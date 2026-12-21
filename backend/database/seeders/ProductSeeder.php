<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Company;
use App\Models\Product;
use App\Models\ProductCategory;

class ProductSeeder extends Seeder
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

        $products = [
            'القهوة' => [
                ['CF-001', 'إسبريسو', 'قهوة إسبريسو مركزة'],
                ['CF-002', 'أمريكانو', 'قهوة إسبريسو مع الماء الساخن'],
                ['CF-003', 'كابتشينو', 'قهوة بالحليب ورغوة الحليب'],
                ['CF-004', 'لاتيه', 'قهوة إسبريسو مع الحليب'],
            ],

            'المشروبات الساخنة' => [
                ['HT-001', 'شاي أحمر', 'شاي أحمر ساخن'],
                ['HT-002', 'شاي أخضر', 'شاي أخضر ساخن'],
                ['HT-003', 'هوت شوكليت', 'مشروب الشوكولاتة الساخنة'],
            ],

            'المشروبات الباردة' => [
                ['CD-001', 'آيس لاتيه', 'قهوة لاتيه باردة'],
                ['CD-002', 'آيس أمريكانو', 'قهوة أمريكانو مثلجة'],
                ['CD-003', 'آيس موكا', 'قهوة باردة بالشوكولاتة'],
            ],

            'العصائر' => [
                ['JR-001', 'عصير برتقال', 'عصير برتقال طازج'],
                ['JR-002', 'عصير مانجو', 'عصير مانجو'],
                ['JR-003', 'عصير فراولة', 'عصير فراولة'],
            ],

            'الحلويات' => [
                ['DS-001', 'تشيز كيك', 'قطعة تشيز كيك'],
                ['DS-002', 'براونيز', 'قطعة براونيز بالشوكولاتة'],
            ],

            'المخبوزات' => [
                ['BK-001', 'كرواسون', 'كرواسون طازج'],
                ['BK-002', 'مافن', 'قطعة مافن'],
            ],

            'الوجبات الخفيفة' => [
                ['SN-001', 'ساندويتش جبن', 'ساندويتش بالجبن'],
                ['SN-002', 'ساندويتش دجاج', 'ساندويتش بالدجاج'],
            ],

            'الإضافات' => [
                ['AD-001', 'جرعة إسبريسو إضافية', 'إضافة جرعة قهوة'],
                ['AD-002', 'نكهة فانيليا', 'إضافة نكهة الفانيليا'],
            ],
        ];

        foreach ($products as $categoryName => $categoryProducts) {

            $category = ProductCategory::where(
                'company_id',
                $company->company_id
            )
                ->where('category_name', $categoryName)
                ->whereNull('parent_category_id')
                ->first();

            if (!$category) {
                $this->command->warn(
                    "لم يتم العثور على التصنيف: {$categoryName}"
                );

                continue;
            }

            foreach ($categoryProducts as [$code, $name, $description]) {

                $product = Product::firstOrCreate(
                    [
                        'company_id' => $company->company_id,
                        'product_code' => $code,
                    ],
                    [
                        'category_id' => $category->category_id,
                        'product_name' => $name,
                        'description' => $description,
                        'product_kind' => 'SELLABLE',
                        'is_active' => true,
                    ]
                );

                $this->command->info(
                    $product->wasRecentlyCreated
                        ? "تمت إضافة المنتج: {$product->product_name}"
                        : "المنتج موجود مسبقًا: {$product->product_name}"
                );
            }
        }

        $this->command->newLine();

        $this->command->info('قائمة المنتجات');

        $this->command->table(
            [
                'رقم المنتج',
                'رمز المنتج',
                'اسم المنتج',
                'التصنيف',
                'النوع',
                'الحالة',
            ],
            Product::where('company_id', $company->company_id)
                ->with('category')
                ->orderBy('product_id')
                ->get()
                ->map(fn ($product) => [
                    $product->product_id,
                    $product->product_code,
                    $product->product_name,
                    $product->category?->category_name,
                    $product->product_kind,
                    $product->is_active ? 'نشط' : 'غير نشط',
                ])
                ->toArray()
        );
    }
}
