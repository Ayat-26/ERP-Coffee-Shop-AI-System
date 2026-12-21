<?php

namespace Database\Seeders;

use App\Models\ProductVariant;
use App\Models\Recipe;
use App\Models\UnitOfMeasure;
use Illuminate\Database\Seeder;
use RuntimeException;

class RecipeSeeder extends Seeder
{
    public function run(): void
    {
        $companyId = 1;

        // تحديد وحدة إخراج كل منتج حسب نوعه
        $variantUnits = [
            // المشروبات: كوب واحد
            1  => 'cup', // إسبريسو
            2  => 'cup', // أمريكانو
            3  => 'cup', // كابتشينو
            4  => 'cup', // لاتيه
            5  => 'cup', // شاي أحمر
            6  => 'cup', // شاي أخضر
            7  => 'cup', // هوت شوكليت
            8  => 'cup', // آيس لاتيه
            9  => 'cup', // آيس أمريكانو
            10 => 'cup', // آيس موكا
            11 => 'cup', // عصير برتقال
            12 => 'cup', // عصير مانجو
            13 => 'cup', // عصير فراولة

            // المأكولات: قطعة واحدة
            14 => 'pcs', // تشيز كيك
            15 => 'pcs', // براونيز
            16 => 'pcs', // كرواسون
            17 => 'pcs', // مافن
            18 => 'pcs', // ساندويتش جبن
            19 => 'pcs', // ساندويتش دجاج

            // المنتجات الإضافية
            20 => 'pcs', // جرعة إسبريسو إضافية
            21 => 'ml', // نكهة فانيليا
        ];

        // جلب وحدات القياس
        $units = UnitOfMeasure::query()
            ->where('company_id', $companyId)
            ->whereIn('abbreviation', ['cup', 'pcs', 'ml'])
            ->get()
            ->keyBy('abbreviation');

       foreach (['cup', 'pcs', 'ml'] as $abbreviation) {
    if (!$units->has($abbreviation)) {
        throw new RuntimeException(
            'وحدة القياس غير موجودة: ' . $abbreviation
        );
    }
}

        // التأكد من وجود متغيرات المنتجات
        $variants = ProductVariant::query()
            ->whereIn('variant_id', array_keys($variantUnits))
            ->get()
            ->keyBy('variant_id');

        foreach ($variantUnits as $variantId => $unitAbbreviation) {
            $variant = $variants->get($variantId);

            if (!$variant) {
                throw new RuntimeException(
                    'متغير المنتج غير موجود، رقمه: ' . $variantId
                );
            }

            if (!$variant->is_active) {
                continue;
            }

            $unit = $units->get($unitAbbreviation);

            // إنشاء الوصفة إذا لم تكن موجودة
            Recipe::firstOrCreate(
                [
                    'variant_id' => $variantId,
                    'recipe_version' => 1,
                ],
                [
                    'output_quantity' => 1,
                    'output_uom_id' => $unit->uom_id,
                    'effective_from' => now()->toDateString(),
                    'is_active' => true,
                ]
            );
        }

        $this->command->info('تم تجهيز وصفات المنتجات بنجاح.');
    }
}
