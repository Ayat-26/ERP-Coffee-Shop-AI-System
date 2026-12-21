<?php

namespace Database\Seeders;

use App\Models\Ingredient;
use App\Models\Recipe;
use App\Models\RecipeIngredient;
use App\Models\UnitOfMeasure;
use Illuminate\Database\Seeder;
use RuntimeException;

class RecipeIngredientSeeder extends Seeder
{
    public function run(): void
    {
        $companyId = 1;

        /*
         * المقادير تقديرية لإنتاج حصة واحدة.
         * الماء والبيض والمكونات غير المسجلة غير محسوبة.
         */
        $recipes = [

            // إسبريسو
            1 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
            ],

            // أمريكانو
            2 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
            ],

            // كابتشينو
            3 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
                ['ingredient_code' => 'ING-002', 'quantity' => 120, 'unit' => 'ml'],
            ],

            // لاتيه
            4 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
                ['ingredient_code' => 'ING-002', 'quantity' => 180, 'unit' => 'ml'],
            ],

            // شاي أحمر
            5 => [
                ['ingredient_code' => 'ING-007', 'quantity' => 3, 'unit' => 'g'],
            ],

            // شاي أخضر
            6 => [
                ['ingredient_code' => 'ING-006', 'quantity' => 3, 'unit' => 'g'],
            ],

            // هوت شوكليت
            7 => [
                ['ingredient_code' => 'ING-004', 'quantity' => 25, 'unit' => 'g'],
                ['ingredient_code' => 'ING-002', 'quantity' => 200, 'unit' => 'ml'],
            ],

            // آيس لاتيه
            8 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
                ['ingredient_code' => 'ING-002', 'quantity' => 180, 'unit' => 'ml'],
            ],

            // آيس أمريكانو
            9 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
            ],

            // آيس موكا
            10 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
                ['ingredient_code' => 'ING-002', 'quantity' => 150, 'unit' => 'ml'],
                ['ingredient_code' => 'ING-005', 'quantity' => 20, 'unit' => 'ml'],
            ],

            // عصير برتقال
            11 => [
                ['ingredient_code' => 'ING-008', 'quantity' => 2, 'unit' => 'pcs'],
            ],

            // عصير مانجو
            12 => [
                ['ingredient_code' => 'ING-010', 'quantity' => 150, 'unit' => 'g'],
            ],

            // عصير فراولة
            13 => [
                ['ingredient_code' => 'ING-009', 'quantity' => 150, 'unit' => 'g'],
            ],

            // تشيز كيك
            14 => [
                ['ingredient_code' => 'ING-014', 'quantity' => 80, 'unit' => 'g'],
                ['ingredient_code' => 'ING-013', 'quantity' => 15, 'unit' => 'g'],
                ['ingredient_code' => 'ING-012', 'quantity' => 10, 'unit' => 'g'],
            ],

            // براونيز
            15 => [
                ['ingredient_code' => 'ING-013', 'quantity' => 25, 'unit' => 'g'],
                ['ingredient_code' => 'ING-012', 'quantity' => 15, 'unit' => 'g'],
                ['ingredient_code' => 'ING-004', 'quantity' => 15, 'unit' => 'g'],
                ['ingredient_code' => 'ING-003', 'quantity' => 20, 'unit' => 'g'],
            ],

            // كرواسون
            16 => [
                ['ingredient_code' => 'ING-013', 'quantity' => 60, 'unit' => 'g'],
                ['ingredient_code' => 'ING-012', 'quantity' => 20, 'unit' => 'g'],
            ],

            // مافن
            17 => [
                ['ingredient_code' => 'ING-013', 'quantity' => 45, 'unit' => 'g'],
                ['ingredient_code' => 'ING-012', 'quantity' => 15, 'unit' => 'g'],
                ['ingredient_code' => 'ING-017', 'quantity' => 2, 'unit' => 'ml'],
                ['ingredient_code' => 'ING-003', 'quantity' => 15, 'unit' => 'g'],
            ],

            // ساندويتش جبن
            18 => [
                ['ingredient_code' => 'ING-016', 'quantity' => 2, 'unit' => 'pcs'],
                ['ingredient_code' => 'ING-014', 'quantity' => 40, 'unit' => 'g'],
            ],

            // ساندويتش دجاج
            19 => [
                ['ingredient_code' => 'ING-016', 'quantity' => 2, 'unit' => 'pcs'],
                ['ingredient_code' => 'ING-015', 'quantity' => 100, 'unit' => 'g'],
                ['ingredient_code' => 'ING-014', 'quantity' => 20, 'unit' => 'g'],
            ],

            // جرعة إسبريسو إضافية
            20 => [
                ['ingredient_code' => 'ING-001', 'quantity' => 18, 'unit' => 'g'],
            ],

            // نكهة فانيليا
            21 => [
                ['ingredient_code' => 'ING-017', 'quantity' => 10, 'unit' => 'ml'],
            ],
        ];

        // جلب المكونات
        $ingredients = Ingredient::query()
            ->where('company_id', $companyId)
            ->whereIn('ingredient_code', collect($recipes)
                ->flatten(1)
                ->pluck('ingredient_code')
                ->unique()
                ->values())
            ->get()
            ->keyBy('ingredient_code');

        // جلب وحدات القياس
        $units = UnitOfMeasure::query()
            ->where('company_id', $companyId)
            ->get()
            ->keyBy('abbreviation');

        // جلب الوصفات
        $recipeRecords = Recipe::query()
            ->whereIn('variant_id', array_keys($recipes))
            ->where('recipe_version', 1)
            ->get()
            ->keyBy('variant_id');

        // التحقق من وجود جميع الوصفات والمكونات والوحدات قبل الإدخال
        foreach ($recipes as $variantId => $items) {
            if (!$recipeRecords->has($variantId)) {
                throw new RuntimeException(
                    'الوصفة غير موجودة لمتغير المنتج رقم: ' . $variantId
                );
            }

            foreach ($items as $item) {
                if (!$ingredients->has($item['ingredient_code'])) {
                    throw new RuntimeException(
                        'المكون غير موجود: ' . $item['ingredient_code']
                    );
                }

                if (!$units->has($item['unit'])) {
                    throw new RuntimeException(
                        'وحدة القياس غير موجودة: ' . $item['unit']
                    );
                }

                $ingredient = $ingredients->get($item['ingredient_code']);
$unit = $units->get($item['unit']);

if ((int) $ingredient->stock_uom_id !== (int) $unit->uom_id) {
    throw new RuntimeException(
        'وحدة قياس الوصفة لا تتطابق مع وحدة تخزين المكون: '
        . $item['ingredient_code']
    );
}
            }
        }

        // إضافة مكونات الوصفات دون تكرارها
        foreach ($recipes as $variantId => $items) {
            $recipe = $recipeRecords->get($variantId);

            foreach ($items as $item) {
                $ingredient = $ingredients->get($item['ingredient_code']);
                $unit = $units->get($item['unit']);

                RecipeIngredient::firstOrCreate(
                    [
                        'recipe_id' => $recipe->recipe_id,
                        'ingredient_id' => $ingredient->ingredient_id,
                    ],
                    [
                        'quantity_required' => $item['quantity'],
                        'uom_id' => $unit->uom_id,
                        'wastage_percent' => 0,
                    ]
                );
            }
        }

        $this->command->info(
            'تم تجهيز مكونات الوصفات بنجاح.'
        );
    }
}
