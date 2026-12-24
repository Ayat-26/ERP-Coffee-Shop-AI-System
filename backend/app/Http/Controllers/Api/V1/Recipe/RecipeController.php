<?php

namespace App\Http\Controllers\Api\V1\Recipe;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\ProductVariant;
use App\Models\Recipe;
use App\Models\UnitOfMeasure;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RecipeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $query = Recipe::query()
            ->with([
                'variant.product',
                'outputUnit',
            ])
            ->whereHas('variant.product', function ($q) use ($companyId) {
                $q->where('company_id', $companyId);
            });

        if ($request->filled('search')) {
            $search = trim($request->input('search'));

            $query->whereHas('variant.product', function ($q) use ($search) {
                $q->where('product_name', 'ILIKE', "%{$search}%");
            });
        }

        if ($request->input('status') === 'active') {
            $query->where('is_active', true);
        } elseif ($request->input('status') === 'inactive') {
            $query->where('is_active', false);
        }

        if ($request->filled('variant_id')) {
            $query->where('variant_id', $request->integer('variant_id'));
        }

        $perPage = min(
            max((int) $request->input('per_page', 10), 1),
            100
        );

        $recipes = $query
            ->orderByDesc('recipe_id')
            ->paginate($perPage);

        $statsQuery = Recipe::query()
            ->whereHas('variant.product', function ($q) use ($companyId) {
                $q->where('company_id', $companyId);
            });

        $stats = [
            'total' => (clone $statsQuery)->count(),
            'active' => (clone $statsQuery)->where('is_active', true)->count(),
            'inactive' => (clone $statsQuery)->where('is_active', false)->count(),
        ];

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب الوصفات بنجاح.',
            'data' => [
                'items' => $recipes->items(),
                'pagination' => [
                    'current_page' => $recipes->currentPage(),
                    'last_page' => $recipes->lastPage(),
                    'per_page' => $recipes->perPage(),
                    'total' => $recipes->total(),
                ],
                'stats' => $stats,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'variant_id' => [
                'required',
                'integer',
                Rule::exists('erp.product_variants', 'variant_id'),
            ],
            'recipe_version' => [
                'required',
                'integer',
                'min:1',
            ],
            'output_quantity' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
            'output_uom_id' => [
                'required',
                'integer',
                Rule::exists('erp.units_of_measure', 'uom_id'),
            ],
            'effective_from' => [
                'required',
                'date',
            ],
            'effective_to' => [
                'nullable',
                'date',
                'after_or_equal:effective_from',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
            'ingredients' => [
                'required',
                'array',
                'min:1',
            ],
            'ingredients.*.ingredient_id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('erp.ingredients', 'ingredient_id'),
            ],
            'ingredients.*.quantity_required' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
            'ingredients.*.uom_id' => [
                'required',
                'integer',
                Rule::exists('erp.units_of_measure', 'uom_id'),
            ],
            'ingredients.*.wastage_percent' => [
                'sometimes',
                'numeric',
                'min:0',
                'max:100',
                'decimal:0,4',
            ],
        ]);

        $this->validateVariant($companyId, $validated['variant_id']);
        $this->validateUnit($validated['output_uom_id']);

        foreach ($validated['ingredients'] as $item) {
            $this->validateIngredient($companyId, $item['ingredient_id']);
            $this->validateUnit($item['uom_id']);
        }

        $this->validateRecipeVersion(
            $validated['variant_id'],
            $validated['recipe_version']
        );

        $recipe = DB::transaction(function () use ($validated) {
            $recipe = Recipe::create([
                'variant_id' => $validated['variant_id'],
                'recipe_version' => $validated['recipe_version'],
                'output_quantity' => $validated['output_quantity'],
                'output_uom_id' => $validated['output_uom_id'],
                'effective_from' => $validated['effective_from'],
                'effective_to' => $validated['effective_to'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            foreach ($validated['ingredients'] as $item) {
                $recipe->ingredients()->create([
                    'ingredient_id' => $item['ingredient_id'],
                    'quantity_required' => $item['quantity_required'],
                    'uom_id' => $item['uom_id'],
                    'wastage_percent' => $item['wastage_percent'] ?? 0,
                ]);
            }

            return $recipe;
        });

        $recipe->load([
            'variant.product',
            'outputUnit',
            'ingredients.ingredient',
            'ingredients.unit',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء الوصفة ومكوناتها بنجاح.',
            'data' => $recipe,
        ], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $recipe = $this->findRecipe($request, $id);

        $recipe->load([
            'variant.product',
            'outputUnit',
            'ingredients.ingredient',
            'ingredients.unit',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب الوصفة بنجاح.',
            'data' => $recipe,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $recipe = $this->findRecipe($request, $id);
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'recipe_version' => [
                'sometimes',
                'required',
                'integer',
                'min:1',
            ],
            'output_quantity' => [
                'sometimes',
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
            'output_uom_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists('erp.units_of_measure', 'uom_id'),
            ],
            'effective_from' => [
                'sometimes',
                'required',
                'date',
            ],
            'effective_to' => [
                'nullable',
                'date',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
            'ingredients' => [
                'sometimes',
                'required',
                'array',
                'min:1',
            ],
            'ingredients.*.ingredient_id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('erp.ingredients', 'ingredient_id'),
            ],
            'ingredients.*.quantity_required' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
            'ingredients.*.uom_id' => [
                'required',
                'integer',
                Rule::exists('erp.units_of_measure', 'uom_id'),
            ],
            'ingredients.*.wastage_percent' => [
                'sometimes',
                'numeric',
                'min:0',
                'max:100',
                'decimal:0,4',
            ],
        ]);

        if (isset($validated['output_uom_id'])) {
            $this->validateUnit($validated['output_uom_id']);
        }

        if (isset($validated['ingredients'])) {
            foreach ($validated['ingredients'] as $item) {
                $this->validateIngredient($companyId, $item['ingredient_id']);
                $this->validateUnit($item['uom_id']);
            }
        }

        if (isset($validated['recipe_version'])) {
            $this->validateRecipeVersion(
                $recipe->variant_id,
                $validated['recipe_version'],
                $recipe->recipe_id
            );
        }

        DB::transaction(function () use ($recipe, $validated) {
            $recipeData = collect($validated)->except('ingredients')->all();

            if (!empty($recipeData)) {
                $recipe->update($recipeData);
            }

            if (array_key_exists('ingredients', $validated)) {
                $recipe->ingredients()->delete();

                foreach ($validated['ingredients'] as $item) {
                    $recipe->ingredients()->create([
                        'ingredient_id' => $item['ingredient_id'],
                        'quantity_required' => $item['quantity_required'],
                        'uom_id' => $item['uom_id'],
                        'wastage_percent' => $item['wastage_percent'] ?? 0,
                    ]);
                }
            }
        });

        $recipe->refresh()->load([
            'variant.product',
            'outputUnit',
            'ingredients.ingredient',
            'ingredients.unit',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم تحديث الوصفة بنجاح.',
            'data' => $recipe,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $recipe = $this->findRecipe($request, $id);

        try {
            DB::transaction(function () use ($recipe) {
                $recipe->ingredients()->delete();
                $recipe->delete();
            });

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف الوصفة بنجاح.',
            ]);
        } catch (QueryException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'لا يمكن حذف الوصفة لأنها مرتبطة بسجلات أخرى.',
            ], 409);
        }
    }

    public function activate(Request $request, int $id): JsonResponse
    {
        $recipe = $this->findRecipe($request, $id);

        $recipe->update(['is_active' => true]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم تفعيل الوصفة.',
            'data' => $recipe,
        ]);
    }

    public function deactivate(Request $request, int $id): JsonResponse
    {
        $recipe = $this->findRecipe($request, $id);

        $recipe->update(['is_active' => false]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم إيقاف الوصفة.',
            'data' => $recipe,
        ]);
    }

    private function findRecipe(Request $request, int $id): Recipe
    {
        return Recipe::query()
            ->where('recipe_id', $id)
            ->whereHas('variant.product', function ($q) use ($request) {
                $q->where('company_id', $request->user()->company_id);
            })
            ->firstOrFail();
    }

    private function validateVariant(int $companyId, int $variantId): void
    {
        $exists = ProductVariant::query()
            ->where('variant_id', $variantId)
            ->whereHas('product', function ($q) use ($companyId) {
                $q->where('company_id', $companyId);
            })
            ->exists();

        if (!$exists) {
            throw ValidationException::withMessages([
                'variant_id' => 'متغير المنتج غير تابع لشركتك.',
            ]);
        }
    }

    private function validateIngredient(int $companyId, int $ingredientId): void
    {
        $exists = Ingredient::query()
            ->where('company_id', $companyId)
            ->where('ingredient_id', $ingredientId)
            ->exists();

        if (!$exists) {
            throw ValidationException::withMessages([
                'ingredients' => 'يوجد مكون غير تابع لشركتك.',
            ]);
        }
    }

    private function validateUnit(int $unitId): void
    {
        if (!UnitOfMeasure::query()->where('uom_id', $unitId)->exists()) {
            throw ValidationException::withMessages([
                'output_uom_id' => 'وحدة القياس غير موجودة.',
            ]);
        }
    }

    private function validateRecipeVersion(
        int $variantId,
        int $version,
        ?int $ignoreId = null
    ): void {
        $query = Recipe::query()
            ->where('variant_id', $variantId)
            ->where('recipe_version', $version);

        if ($ignoreId !== null) {
            $query->where('recipe_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'recipe_version' => 'رقم إصدار الوصفة مستخدم لهذا المتغير مسبقًا.',
            ]);
        }
    }
}
