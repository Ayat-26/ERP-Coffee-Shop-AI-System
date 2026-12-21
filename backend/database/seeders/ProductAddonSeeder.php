<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductAddonSeeder extends Seeder
{
    public function run(): void
    {
        /*
         * ربط الإضافات بالمنتجات المناسبة.
         *
         * المفتاح: addon_id
         * القيمة: product_id[]
         */

        $relations = [
            // جرعة إسبريسو إضافية
            1 => [2, 3, 4, 7, 8, 9, 10],

            // نكهة فانيليا
            2 => [1, 2, 3, 4, 7, 8, 9, 10],

            // نكهة كراميل
            3 => [1, 2, 3, 4, 7, 8, 9, 10],

            // نكهة بندق
            4 => [1, 2, 3, 4, 7, 8, 9, 10],

            // كريمة إضافية
            5 => [3, 4, 7, 8, 10],

            // صوص شوكولاتة
            6 => [3, 4, 7, 8, 10],

            // حليب إضافي
            7 => [3, 4, 7, 8, 10],

            // حليب خالي الدسم
            8 => [3, 4, 7, 8, 10],

            // حليب نباتي
            9 => [3, 4, 7, 8, 10],
        ];

        $companyId = 1;

        $inserted = 0;
        $existing = 0;
        $skipped = 0;

        DB::transaction(function () use (
            $relations,
            $companyId,
            &$inserted,
            &$existing,
            &$skipped
        ) {
            foreach ($relations as $addonId => $productIds) {

                // التأكد من وجود الإضافة ونشاطها
                $addonExists = DB::table('erp.addons')
                    ->where('addon_id', $addonId)
                    ->where('company_id', $companyId)
                    ->where('is_active', true)
                    ->exists();

                if (!$addonExists) {
                    $skipped += count($productIds);
                    continue;
                }

                foreach ($productIds as $productId) {

                    // التأكد من وجود المنتج ونشاطه
                    $productExists = DB::table('erp.products')
                        ->where('product_id', $productId)
                        ->where('company_id', $companyId)
                        ->where('is_active', true)
                        ->exists();

                    if (!$productExists) {
                        $skipped++;
                        continue;
                    }

                    // التحقق من عدم وجود العلاقة مسبقًا
                    $linkExists = DB::table('erp.product_addons')
                        ->where('product_id', $productId)
                        ->where('addon_id', $addonId)
                        ->exists();

                    if ($linkExists) {
                        $existing++;
                        continue;
                    }

                    // إضافة العلاقة
                    DB::table('erp.product_addons')->insert([
                        'product_id' => $productId,
                        'addon_id' => $addonId,
                    ]);

                    $inserted++;
                }
            }
        });

        $this->command->info(
            "تمت إضافة {$inserted} علاقة جديدة بين المنتجات والإضافات."
        );

        $this->command->info(
            "تم تجاوز {$existing} علاقة موجودة مسبقًا."
        );

        $this->command->info(
            "تم تجاوز {$skipped} علاقة بسبب عدم وجود المنتج أو الإضافة أو عدم نشاطهما."
        );

        $this->command->info(
            'اكتملت عملية ربط المنتجات بالإضافات بنجاح.'
        );
    }
}
