<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ProductModifier;
use App\Models\ProductModifierOption;

class ProductModifierOptionSeeder extends Seeder
{
    public function run(): void
    {
        $modifiers = [
            'حجم المشروب' => [
                ['صغير', 0, true],
                ['متوسط', 500, false],
                ['كبير', 1000, false],
            ],

            'نوع الحليب' => [
                ['حليب كامل الدسم', 0, true],
                ['حليب خالي الدسم', 0, false],
                ['حليب نباتي', 300, false],
            ],

            'درجة السكر' => [
                ['عادي', 0, true],
                ['قليل السكر', 0, false],
                ['بدون سكر', 0, false],
            ],

            'درجة الحرارة' => [
                ['ساخن', 0, true],
                ['بارد', 0, false],
            ],

            'إضافات النكهة' => [
                ['فانيليا', 200, false],
                ['كراميل', 200, false],
                ['بندق', 250, false],
            ],
        ];

        foreach ($modifiers as $modifierName => $options) {

            $modifier = ProductModifier::where(
                'modifier_name',
                $modifierName
            )->first();

            if (!$modifier) {
                $this->command->warn(
                    "لم يتم العثور على مجموعة الخيارات: {$modifierName}"
                );

                continue;
            }

            foreach ($options as [$optionName, $priceDelta, $isDefault]) {

                $option = ProductModifierOption::firstOrCreate(
                    [
                        'modifier_id' => $modifier->modifier_id,
                        'option_name' => $optionName,
                    ],
                    [
                        'price_delta' => $priceDelta,
                        'is_default' => $isDefault,
                    ]
                );

                $this->command->info(
                    $option->wasRecentlyCreated
                        ? "تمت إضافة الخيار: {$option->option_name}"
                        : "الخيار موجود مسبقًا: {$option->option_name}"
                );
            }
        }

        $this->command->newLine();

        $this->command->info('قائمة خيارات المنتجات');

        $this->command->table(
            [
                'رقم الخيار',
                'مجموعة الخيارات',
                'اسم الخيار',
                'فرق السعر',
                'افتراضي',
            ],
            ProductModifierOption::with('modifier')
                ->orderBy('option_id')
                ->get()
                ->map(fn ($option) => [
                    $option->option_id,
                    $option->modifier?->modifier_name,
                    $option->option_name,
                    $option->price_delta,
                    $option->is_default ? 'نعم' : 'لا',
                ])
                ->toArray()
        );
    }
}
