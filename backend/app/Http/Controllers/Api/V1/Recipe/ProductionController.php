<?php

namespace App\Http\Controllers\Api\V1\Recipe;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Models\Recipe;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ProductionController extends Controller
{
    /**
     * معاينة احتياجات الإنتاج دون تعديل المخزون.
     */
    public function preview(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'variant_id' => [
                'required',
                'integer',
                'exists:pgsql.product_variants,variant_id'
            ],
            'production_quantity' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
            'recipe_id' => [
                'nullable',
                'integer',
            ],
        ]);

        $companyId = $request->user()->company_id;

        $variant = ProductVariant::query()
            ->where('variant_id', $validated['variant_id'])
            ->whereHas('product', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            })
            ->first();

        if (!$variant) {
            throw ValidationException::withMessages([
                'variant_id' => 'متغير المنتج غير موجود أو لا يتبع شركتك.',
            ]);
        }

        $today = now()->toDateString();

        $recipeQuery = Recipe::query()
            ->where('variant_id', $variant->variant_id)
            ->where('is_active', true)
            ->whereDate('effective_from', '<=', $today)
            ->where(function ($query) use ($today) {
                $query->whereNull('effective_to')
                    ->orWhereDate('effective_to', '>=', $today);
            })
            ->with([
                'variant.product',
                'outputUnit',
                'ingredients.ingredient.stockUnit',
                'ingredients.unit',
            ]);

        if (isset($validated['recipe_id'])) {
            $recipeQuery->where('recipe_id', $validated['recipe_id']);
        }

        $recipes = $recipeQuery
            ->orderByDesc('recipe_version')
            ->get();

        if ($recipes->isEmpty()) {
            throw ValidationException::withMessages([
                'recipe_id' => 'لا توجد وصفة نشطة وسارية لهذا المتغير.',
            ]);
        }

        if ($recipes->count() > 1) {
            throw ValidationException::withMessages([
                'recipe_id' => 'توجد عدة وصفات نشطة وسارية. يجب تحديد إصدار الوصفة المطلوب.',
            ]);
        }

        $recipe = $recipes->first();

        if ((float) $recipe->output_quantity <= 0) {
            throw ValidationException::withMessages([
                'recipe_id' => 'كمية ناتج الوصفة غير صالحة.',
            ]);
        }

        $productionQuantity = (float) $validated['production_quantity'];

        $factor = $productionQuantity /
            (float) $recipe->output_quantity;

        $ingredients = $recipe->ingredients->map(
            function ($item) use ($factor) {
                $requiredQuantity = (float) $item->quantity_required
                    * $factor;

                $wastagePercent = (float) $item->wastage_percent;

                $wastageQuantity = $requiredQuantity
                    * ($wastagePercent / 100);

                $totalQuantity = $requiredQuantity
                    + $wastageQuantity;

                return [
                    'recipe_ingredient_id' => $item->recipe_ingredient_id,
                    'ingredient_id' => $item->ingredient_id,
                    'ingredient_name' => $item->ingredient?->ingredient_name,
                    'quantity_required' => round($requiredQuantity, 4),
                    'wastage_percent' => $wastagePercent,
                    'wastage_quantity' => round($wastageQuantity, 4),
                    'total_quantity' => round($totalQuantity, 4),
                    'uom_id' => $item->uom_id,
                    'unit_name' => $item->unit?->uom_name,
                    'stock_uom_id' => $item->ingredient?->stock_uom_id,
                    'stock_unit_name' => $item->ingredient?->stockUnit?->uom_name,
                ];
            }
        );

        return response()->json([
            'status' => 'success',
            'message' => 'تم احتساب احتياجات الإنتاج بنجاح.',
            'data' => [
                'recipe' => [
                    'recipe_id' => $recipe->recipe_id,
                    'recipe_version' => $recipe->recipe_version,
                    'variant_id' => $recipe->variant_id,
                    'product_name' => $recipe->variant?->product?->product_name,
                    'output_quantity' => (float) $recipe->output_quantity,
                    'output_unit' => $recipe->outputUnit?->uom_name,
                ],
                'production' => [
                    'production_quantity' => $productionQuantity,
                    'production_factor' => round($factor, 6),
                ],
                'ingredients' => $ingredients,
            ],
        ]);
    }
}
