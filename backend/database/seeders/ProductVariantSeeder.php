<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductVariantSeeder extends Seeder
{
    public function run(): void
    {
        $products = DB::table('erp.products')
            ->select('product_id', 'product_name')
            ->where('is_active', true)
            ->orderBy('product_id')
            ->get();

        $inserted = 0;
        $existing = 0;

        DB::transaction(function () use (
            $products,
            &$inserted,
            &$existing
        ) {
            foreach ($products as $product) {
                $variantExists = DB::table('erp.product_variants')
                    ->where('product_id', $product->product_id)
                    ->where('variant_name', 'الأساسي')
                    ->exists();

                if ($variantExists) {
                    $existing++;
                    continue;
                }

                DB::table('erp.product_variants')->insert([
                    'product_id' => $product->product_id,
                    'variant_name' => 'الأساسي',
                    'sku' => null,
                    'barcode' => null,
                    'is_active' => true,
                ]);

                $inserted++;
            }
        });

        $this->command->info(
            "تمت إضافة {$inserted} متغير أساسي جديد."
        );

        $this->command->info(
            "تم تجاوز {$existing} متغير موجود مسبقًا."
        );

        $this->command->info(
            'اكتملت عملية تجهيز متغيرات المنتجات بنجاح.'
        );
    }
}
