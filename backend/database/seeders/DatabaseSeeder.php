<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([

            // بيانات الشركة والفروع
            CompanySeeder::class,
            BranchSeeder::class,

            // المستخدمون والصلاحيات
            PermissionSeeder::class,
            RoleSeeder::class,
            UserSeeder::class,
            UserBranchAccessSeeder::class,

            // تصنيفات المنتجات والمنتجات ومتغيراتها
            ProductCategorySeeder::class,
            ProductSeeder::class,
            ProductVariantSeeder::class,

            // الإضافات وربطها بالمنتجات
            AddonSeeder::class,
            ProductAddonSeeder::class,

            // مجموعات الخيارات وخياراتها
            ProductModifierSeeder::class,
            ProductModifierOptionSeeder::class,
            ProductModifierLinkSeeder::class,

            // وحدات القياس
            UnitOfMeasureSeeder::class,

            // المكونات
            IngredientSeeder::class,

            // الوصفات
            RecipeSeeder::class,

            // مكونات الوصفات وكمياتها
            RecipeIngredientSeeder::class,

            // بدائل المكونات
            IngredientSubstitutionSeeder::class,

        ]);
    }
}
