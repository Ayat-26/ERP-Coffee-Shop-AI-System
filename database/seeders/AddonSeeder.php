<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Addon;
use App\Models\Company;

class AddonSeeder extends Seeder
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

        $addons = [
            'جرعة إسبريسو إضافية',
            'نكهة فانيليا',
            'نكهة كراميل',
            'نكهة بندق',
            'كريمة إضافية',
            'صوص شوكولاتة',
            'حليب إضافي',
            'حليب خالي الدسم',
            'حليب نباتي',
        ];

        foreach ($addons as $addonName) {
            $addon = Addon::firstOrCreate(
                [
                    'company_id' => $company->company_id,
                    'addon_name' => $addonName,
                ],
                [
                    'is_active' => true,
                ]
            );

            $this->command->info(
                $addon->wasRecentlyCreated
                    ? "تمت إضافة الإضافة: {$addon->addon_name}"
                    : "الإضافة موجودة مسبقًا: {$addon->addon_name}"
            );
        }

        $this->command->newLine();

        $this->command->info('قائمة الإضافات');

        $this->command->table(
            [
                'رقم الإضافة',
                'اسم الإضافة',
                'الحالة',
            ],
            Addon::where('company_id', $company->company_id)
                ->orderBy('addon_id')
                ->get()
                ->map(fn ($addon) => [
                    $addon->addon_id,
                    $addon->addon_name,
                    $addon->is_active ? 'نشط' : 'غير نشط',
                ])
                ->toArray()
        );
    }
}
