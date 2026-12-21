<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductModifierLinkSeeder extends Seeder
{
    public function run(): void
    {
        $links = [
            // إسبريسو
            ['product_id' => 1, 'modifier_id' => 1],
            ['product_id' => 1, 'modifier_id' => 3],
            ['product_id' => 1, 'modifier_id' => 4],
            ['product_id' => 1, 'modifier_id' => 5],

            // أمريكانو
            ['product_id' => 2, 'modifier_id' => 1],
            ['product_id' => 2, 'modifier_id' => 3],
            ['product_id' => 2, 'modifier_id' => 4],
            ['product_id' => 2, 'modifier_id' => 5],

            // كابتشينو
            ['product_id' => 3, 'modifier_id' => 1],
            ['product_id' => 3, 'modifier_id' => 2],
            ['product_id' => 3, 'modifier_id' => 3],
            ['product_id' => 3, 'modifier_id' => 4],
            ['product_id' => 3, 'modifier_id' => 5],

            // لاتيه
            ['product_id' => 4, 'modifier_id' => 1],
            ['product_id' => 4, 'modifier_id' => 2],
            ['product_id' => 4, 'modifier_id' => 3],
            ['product_id' => 4, 'modifier_id' => 4],
            ['product_id' => 4, 'modifier_id' => 5],

            // شاي أحمر
            ['product_id' => 5, 'modifier_id' => 3],

            // شاي أخضر
            ['product_id' => 6, 'modifier_id' => 3],

            // هوت شوكليت
            ['product_id' => 7, 'modifier_id' => 1],
            ['product_id' => 7, 'modifier_id' => 2],
            ['product_id' => 7, 'modifier_id' => 4],
            ['product_id' => 7, 'modifier_id' => 5],

            // آيس لاتيه
            ['product_id' => 8, 'modifier_id' => 1],
            ['product_id' => 8, 'modifier_id' => 2],
            ['product_id' => 8, 'modifier_id' => 3],
            ['product_id' => 8, 'modifier_id' => 5],

            // آيس أمريكانو
            ['product_id' => 9, 'modifier_id' => 1],
            ['product_id' => 9, 'modifier_id' => 3],
            ['product_id' => 9, 'modifier_id' => 5],

            // آيس موكا
            ['product_id' => 10, 'modifier_id' => 1],
            ['product_id' => 10, 'modifier_id' => 2],
            ['product_id' => 10, 'modifier_id' => 3],
            ['product_id' => 10, 'modifier_id' => 5],

            // عصير برتقال
            ['product_id' => 11, 'modifier_id' => 1],

            // عصير مانجو
            ['product_id' => 12, 'modifier_id' => 1],

            // عصير فراولة
            ['product_id' => 13, 'modifier_id' => 1],

            // الحلويات والوجبات
            // لا تحتاج حاليًا إلى مجموعات خيارات.

        ];

        DB::transaction(function () use ($links) {
            $inserted = 0;

            foreach ($links as $link) {
                $exists = DB::table('erp.product_modifier_links')
                    ->where('product_id', $link['product_id'])
                    ->where('modifier_id', $link['modifier_id'])
                    ->exists();

                if (!$exists) {
                    DB::table('erp.product_modifier_links')->insert($link);
                    $inserted++;
                }
            }

            $this->command->info(
                "تمت إضافة {$inserted} علاقة جديدة بين المنتجات ومجموعات الخيارات."
            );

            $this->command->info(
                'تم الحفاظ على العلاقات الموجودة دون تكرار.'
            );
        });
    }
}
