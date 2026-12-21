<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Company;
use App\Models\Branch;

class BranchSeeder extends Seeder
{
    public function run(): void
    {
        // البحث عن الشركة التي أنشأناها سابقًا
        $company = Company::where(
            'company_code',
            'COFFEE-001'
        )->first();

        if (!$company) {
            $this->command->error(
                'لم يتم العثور على الشركة. يرجى تشغيل CompanySeeder أولًا.'
            );

            return;
        }

        // بيانات الفروع التجريبية
        $branches = [
            [
                'branch_code' => 'BR-001',
                'branch_name' => 'الفرع الرئيسي',
                'phone' => '777000001',
                'email' => 'main@coffee.example',
                'country_code' => 'YE',
                'city' => 'صنعاء',
                'address' => 'اليمن، صنعاء، الفرع الرئيسي',
                'timezone_name' => 'Asia/Aden',
                'is_active' => true,
            ],
            [
                'branch_code' => 'BR-002',
                'branch_name' => 'فرع التحرير',
                'phone' => '777000002',
                'email' => 'tahrir@coffee.example',
                'country_code' => 'YE',
                'city' => 'صنعاء',
                'address' => 'اليمن، صنعاء، منطقة التحرير',
                'timezone_name' => 'Asia/Aden',
                'is_active' => true,
            ],
        ];

        foreach ($branches as $branchData) {

            $branch = Branch::firstOrCreate(
                [
                    'company_id' => $company->company_id,
                    'branch_code' => $branchData['branch_code'],
                ],
                $branchData
            );

            $this->command->info(
                $branch->wasRecentlyCreated
                    ? "تمت إضافة الفرع: {$branch->branch_name}"
                    : "الفرع موجود مسبقًا: {$branch->branch_name}"
            );
        }

        $this->command->newLine();

        $this->command->info('قائمة الفروع');

        $this->command->table(
            [
                'رقم الفرع',
                'رمز الفرع',
                'اسم الفرع',
                'المدينة',
                'الحالة',
            ],
            Branch::where('company_id', $company->company_id)
                ->orderBy('branch_id')
                ->get()
                ->map(fn ($branch) => [
                    $branch->branch_id,
                    $branch->branch_code,
                    $branch->branch_name,
                    $branch->city,
                    $branch->is_active ? 'نشط' : 'غير نشط',
                ])
                ->toArray()
        );
    }
}
