<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Company;

class CompanySeeder extends Seeder
{
    /**
     * إضافة شركة تجريبية إلى قاعدة البيانات.
     */
    public function run(): void
    {
        // إنشاء الشركة إذا لم تكن موجودة مسبقًا
        $company = Company::firstOrCreate(
            [
                'company_code' => 'COFFEE-001',
            ],
            [
                'legal_name' => 'شركة مقهى النموذج',
                'trading_name' => 'مقهى النموذج',
                'tax_registration_no' => null,
                'base_currency_code' => 'YER',
                'timezone_name' => 'Asia/Aden',
                'fiscal_year_start_month' => 1,
                'is_active' => true,
            ]
        );

        // تحديد حالة العملية
        if ($company->wasRecentlyCreated) {
            $this->command->info(
                'تمت إضافة الشركة بنجاح.'
            );
        } else {
            $this->command->warn(
                'الشركة موجودة مسبقًا، لم تتم إضافة سجل مكرر.'
            );
        }

        // عرض بيانات الشركة
        $this->command->newLine();

        $this->command->info(
            'بيانات الشركة'
        );

        $this->command->table(
            [
                'رقم الشركة',
                'رمز الشركة',
                'الاسم القانوني',
                'الاسم التجاري',
                'العملة الأساسية',
                'المنطقة الزمنية',
                'الحالة',
            ],
            [
                [
                    $company->company_id,
                    $company->company_code,
                    $company->legal_name,
                    $company->trading_name,
                    $company->base_currency_code,
                    $company->timezone_name,
                    $company->is_active ? 'نشطة' : 'غير نشطة',
                ],
            ]
        );
    }
}
