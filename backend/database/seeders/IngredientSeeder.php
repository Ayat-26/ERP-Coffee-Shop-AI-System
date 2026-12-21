<?php

namespace Database\Seeders;

use App\Models\Ingredient;
use App\Models\UnitOfMeasure;
use Illuminate\Database\Seeder;
use RuntimeException;

class IngredientSeeder extends Seeder
{
    public function run(): void
    {
        $companyId = 1;

        $units = UnitOfMeasure::query()
            ->where('company_id', $companyId)
            ->get()
            ->keyBy('abbreviation');

        $ingredients = [
            [
                'ingredient_code' => 'ING-001',
                'ingredient_name' => 'حبوب القهوة',
                'unit' => 'g',
                'minimum_quantity' => '1000',
            ],
            [
                'ingredient_code' => 'ING-002',
                'ingredient_name' => 'الحليب',
                'unit' => 'ml',
                'minimum_quantity' => '2000',
            ],
            [
                'ingredient_code' => 'ING-003',
                'ingredient_name' => 'السكر',
                'unit' => 'g',
                'minimum_quantity' => '1000',
            ],
            [
                'ingredient_code' => 'ING-004',
                'ingredient_name' => 'مسحوق الشوكولاتة',
                'unit' => 'g',
                'minimum_quantity' => '500',
            ],
            [
                'ingredient_code' => 'ING-005',
                'ingredient_name' => 'صلصة الشوكولاتة',
                'unit' => 'ml',
                'minimum_quantity' => '500',
            ],
            [
                'ingredient_code' => 'ING-006',
                'ingredient_name' => 'مسحوق الشاي الأخضر',
                'unit' => 'g',
                'minimum_quantity' => '250',
            ],
            [
                'ingredient_code' => 'ING-007',
                'ingredient_name' => 'أوراق الشاي الأسود',
                'unit' => 'g',
                'minimum_quantity' => '250',
            ],
            [
                'ingredient_code' => 'ING-008',
                'ingredient_name' => 'البرتقال',
                'unit' => 'pcs',
                'minimum_quantity' => '20',
            ],
            [
                'ingredient_code' => 'ING-009',
                'ingredient_name' => 'الفراولة',
                'unit' => 'g',
                'minimum_quantity' => '1000',
            ],
            [
                'ingredient_code' => 'ING-010',
                'ingredient_name' => 'المانجو',
                'unit' => 'g',
                'minimum_quantity' => '1000',
            ],
            [
                'ingredient_code' => 'ING-011',
                'ingredient_name' => 'الكريمة المخفوقة',
                'unit' => 'ml',
                'minimum_quantity' => '500',
            ],
            [
                'ingredient_code' => 'ING-012',
                'ingredient_name' => 'الزبدة',
                'unit' => 'g',
                'minimum_quantity' => '500',
            ],
            [
                'ingredient_code' => 'ING-013',
                'ingredient_name' => 'الدقيق',
                'unit' => 'g',
                'minimum_quantity' => '1000',
            ],
            [
                'ingredient_code' => 'ING-014',
                'ingredient_name' => 'الجبن',
                'unit' => 'g',
                'minimum_quantity' => '500',
            ],
            [
                'ingredient_code' => 'ING-015',
                'ingredient_name' => 'صدور الدجاج',
                'unit' => 'g',
                'minimum_quantity' => '1000',
            ],
            [
                'ingredient_code' => 'ING-016',
                'ingredient_name' => 'الخبز',
                'unit' => 'pcs',
                'minimum_quantity' => '20',
            ],
            [
                'ingredient_code' => 'ING-017',
                'ingredient_name' => 'الفانيليا',
                'unit' => 'ml',
                'minimum_quantity' => '100',
            ],
        ];

        foreach ($ingredients as $ingredient) {
            $unit = $units->get($ingredient['unit']);

            if (!$unit) {
                throw new RuntimeException(
                    'وحدة القياس غير موجودة: ' . $ingredient['unit']
                );
            }

            Ingredient::updateOrCreate(
                [
                    'company_id' => $companyId,
                    'ingredient_code' => $ingredient['ingredient_code'],
                ],
                [
                    'ingredient_name' => $ingredient['ingredient_name'],
                    'stock_uom_id' => $unit->uom_id,
                    'minimum_quantity' => $ingredient['minimum_quantity'],
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('تم تجهيز مكونات الكوفي شوب بنجاح.');
    }
}
