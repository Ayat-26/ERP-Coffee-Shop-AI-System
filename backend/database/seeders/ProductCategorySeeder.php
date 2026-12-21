<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Company;
use App\Models\ProductCategory;

class ProductCategorySeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where(
            'company_code',
            'COFFEE-001'
        )->first();

        if (!$company) {
            $this->command->error(
                'لم يتم العثور على الشركة. يرجى تشغيل CompanySeeder أولاً.'
            );

            return;
        }

        $categories = [
            'القهوة',
            'المشروبات الساخنة',
            'المشروبات الباردة',
            'العصائر',
            'الحلويات',
            'المخبوزات',
            'الوجبات الخفيفة',
            'الإضافات',
        ];

        foreach ($categories as $categoryName) {
            $category = ProductCategory::firstOrCreate(
                [
                    'company_id' => $company->company_id,
                    'category_name' => $categoryName,
                    'parent_category_id' => null,
                ],
                [
                    'is_active' => true,
                ]
            );

            $this->command->info(
                $category->wasRecentlyCreated
                    ? "تمت إضافة التصنيف: {$category->category_name}"
                    : "التصنيف موجود مسبقًا: {$category->category_name}"
            );
        }

        $this->command->newLine();

        $this->command->info('قائمة تصنيفات المنتجات');

        $this->command->table(
            [
                'رقم التصنيف',
                'اسم التصنيف',
                'الحالة',
            ],
            ProductCategory::where(
                'company_id',
                $company->company_id
            )
                ->orderBy('category_id')
                ->get()
                ->map(fn ($category) => [
                    $category->category_id,
                    $category->category_name,
                    $category->is_active ? 'نشط' : 'غير نشط',
                ])
                ->toArray()
        );
    }
}
