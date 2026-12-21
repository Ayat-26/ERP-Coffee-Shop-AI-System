<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class IngredientSubstitutionSeeder extends Seeder
{
    public function run(): void
    {
        // لا توجد بدائل معتمدة حاليًا.
        // ستضاف البدائل بعد تحديد المكونات البديلة
        // ومعامل التحويل المناسب لكل بديل.

        $this->command->info(
            'لا توجد بدائل مكونات معتمدة لإضافتها حاليًا.'
        );
    }
}
