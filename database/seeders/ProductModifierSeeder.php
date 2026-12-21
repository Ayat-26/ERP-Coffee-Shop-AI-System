<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Company;
use App\Models\ProductModifier;

class ProductModifierSeeder extends Seeder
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

        $modifiers = [
            [
                'modifier_name' => 'حجم المشروب',
                'modifier_type' => 'OPTION',
                'is_required' => true,
            ],
            [
                'modifier_name' => 'نوع الحليب',
                'modifier_type' => 'OPTION',
                'is_required' => false,
            ],
            [
                'modifier_name' => 'درجة السكر',
                'modifier_type' => 'OPTION',
                'is_required' => false,
            ],
            [
                'modifier_name' => 'درجة الحرارة',
                'modifier_type' => 'OPTION',
                'is_required' => true,
            ],
            [
                'modifier_name' => 'إضافات النكهة',
                'modifier_type' => 'OPTION',
                'is_required' => false,
            ],
        ];

        foreach ($modifiers as $modifierData) {
            $modifier = ProductModifier::firstOrCreate(
                [
                    'company_id' => $company->company_id,
                    'modifier_name' => $modifierData['modifier_name'],
                ],
                [
                    'modifier_type' => $modifierData['modifier_type'],
                    'is_required' => $modifierData['is_required'],
                    'is_active' => true,
                ]
            );

            $this->command->info(
                $modifier->wasRecentlyCreated
                    ? "تمت إضافة مجموعة الخيارات: {$modifier->modifier_name}"
                    : "مجموعة الخيارات موجودة مسبقًا: {$modifier->modifier_name}"
            );
        }

        $this->command->newLine();

        $this->command->info('قائمة مجموعات الخيارات');

        $this->command->table(
            [
                'رقم المجموعة',
                'اسم المجموعة',
                'النوع',
                'مطلوبة',
                'الحالة',
            ],
            ProductModifier::where(
                'company_id',
                $company->company_id
            )
                ->orderBy('modifier_id')
                ->get()
                ->map(fn ($modifier) => [
                    $modifier->modifier_id,
                    $modifier->modifier_name,
                    $modifier->modifier_type,
                    $modifier->is_required ? 'نعم' : 'لا',
                    $modifier->is_active ? 'نشط' : 'غير نشط',
                ])
                ->toArray()
        );
    }
}
