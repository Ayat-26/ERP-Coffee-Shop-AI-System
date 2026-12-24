<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\UnitOfMeasure;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class IngredientController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $query = Ingredient::query()
            ->where('company_id', $companyId)
            ->with('stockUnit');

        if ($request->filled('search')) {
            $search = trim($request->input('search'));

            $query->where(function ($q) use ($search) {
                $q->where('ingredient_name', 'ILIKE', "%{$search}%")
                    ->orWhere('ingredient_code', 'ILIKE', "%{$search}%");
            });
        }

        if ($request->input('status') === 'active') {
            $query->where('is_active', true);
        } elseif ($request->input('status') === 'inactive') {
            $query->where('is_active', false);
        }

        $stats = Ingredient::query()
            ->where('company_id', $companyId)
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('COUNT(*) FILTER (WHERE is_active = true) as active')
            ->selectRaw('COUNT(*) FILTER (WHERE is_active = false) as inactive')
            ->first();

        $perPage = min(
            max((int) $request->input('per_page', 10), 1),
            100
        );

        $ingredients = $query
            ->orderBy('ingredient_name')
            ->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب المكونات بنجاح.',
            'data' => [
                'items' => $ingredients->items(),
                'pagination' => [
                    'current_page' => $ingredients->currentPage(),
                    'last_page' => $ingredients->lastPage(),
                    'per_page' => $ingredients->perPage(),
                    'total' => $ingredients->total(),
                ],
                'stats' => [
                    'total' => (int) $stats->total,
                    'active' => (int) $stats->active,
                    'inactive' => (int) $stats->inactive,
                ],
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'ingredient_code' => [
                'required',
                'string',
                'max:100',
            ],
            'ingredient_name' => [
                'required',
                'string',
                'max:255',
            ],
            'stock_uom_id' => [
                'required',
                'integer',
                Rule::exists('erp.units_of_measure', 'uom_id'),
            ],
            'minimum_quantity' => [
                'required',
                'numeric',
                'min:0',
                'decimal:0,4',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $this->validateUnit($validated['stock_uom_id']);

        $this->validateUniqueCode(
            $companyId,
            $validated['ingredient_code']
        );

        $ingredient = Ingredient::create([
            ...$validated,
            'company_id' => $companyId,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $ingredient->load('stockUnit');

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء المكون بنجاح.',
            'data' => $ingredient,
        ], 201);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $ingredient = $this->findIngredient(
            $request,
            $id
        );

        $ingredient->load('stockUnit');

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب المكون بنجاح.',
            'data' => $ingredient,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $ingredient = $this->findIngredient(
            $request,
            $id
        );

        $validated = $request->validate([
            'ingredient_code' => [
                'sometimes',
                'required',
                'string',
                'max:100',
            ],
            'ingredient_name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
            ],
            'stock_uom_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists('erp.units_of_measure', 'uom_id'),
            ],
            'minimum_quantity' => [
                'sometimes',
                'required',
                'numeric',
                'min:0',
                'decimal:0,4',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        if (isset($validated['stock_uom_id'])) {
            $this->validateUnit($validated['stock_uom_id']);
        }

        if (isset($validated['ingredient_code'])) {
            $this->validateUniqueCode(
                $companyId,
                $validated['ingredient_code'],
                $id
            );
        }

        $ingredient->update($validated);
        $ingredient->load('stockUnit');

        return response()->json([
            'status' => 'success',
            'message' => 'تم تحديث المكون بنجاح.',
            'data' => $ingredient,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $ingredient = $this->findIngredient(
            $request,
            $id
        );

        try {
            $ingredient->delete();

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف المكون بنجاح.',
            ]);
        } catch (QueryException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'لا يمكن حذف المكون لأنه مرتبط بسجلات أخرى.',
            ], 409);
        }
    }

    private function findIngredient(
        Request $request,
        int $id
    ): Ingredient {
        return Ingredient::query()
            ->where('company_id', $request->user()->company_id)
            ->where('ingredient_id', $id)
            ->firstOrFail();
    }

private function validateUnit(int $unitId, int $companyId): void
{
    $exists = UnitOfMeasure::query()
        ->where('uom_id', $unitId)
        ->where('company_id', $companyId)
        ->exists();

    if (!$exists) {
        throw ValidationException::withMessages([
            'stock_uom_id' => 'وحدة القياس المحددة غير موجودة أو لا تتبع شركتك.',
        ]);
    }
}

    private function validateUniqueCode(
        int $companyId,
        string $code,
        ?int $ignoreId = null
    ): void {
        $query = Ingredient::query()
            ->where('company_id', $companyId)
            ->where('ingredient_code', $code);

        if ($ignoreId !== null) {
            $query->where('ingredient_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'ingredient_code' => 'كود المكون مستخدم مسبقًا.',
            ]);
        }
    }
}
