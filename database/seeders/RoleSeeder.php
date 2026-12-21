<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Company;
use App\Models\Role;
use App\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // البحث عن الشركة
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

        // إنشاء دور مدير النظام
        $role = Role::firstOrCreate(
            [
                'company_id' => $company->company_id,
                'role_name' => 'مدير النظام',
            ],
            [
                'description' => 'يمتلك صلاحيات إدارة النظام والوصول إلى وحداته.',
            ]
        );

        $this->command->info(
            $role->wasRecentlyCreated
                ? 'تمت إضافة دور مدير النظام.'
                : 'دور مدير النظام موجود مسبقًا.'
        );

        // جلب جميع الصلاحيات الموجودة
        $permissions = Permission::all();

        // ربط الصلاحيات بالدور دون تكرار العلاقات
        $role->permissions()->syncWithoutDetaching(
            $permissions->pluck('permission_id')->all()
        );

        $this->command->info(
            'تم ربط الصلاحيات بدور مدير النظام.'
        );

        // عرض الأدوار وصلاحياتها
        $this->command->newLine();

        $this->command->info('بيانات دور مدير النظام');

        $this->command->table(
            [
                'رقم الدور',
                'اسم الدور',
                'عدد الصلاحيات',
            ],
            [
                [
                    $role->role_id,
                    $role->role_name,
                    $role->permissions()->count(),
                ],
            ]
        );

        $this->command->info('الصلاحيات المرتبطة بالدور');

        $this->command->table(
            [
                'رمز الصلاحية',
                'الوصف',
            ],
            $role->permissions()
                ->orderBy('permission_key')
                ->get()
                ->map(fn ($permission) => [
                    $permission->permission_key,
                    $permission->description,
                ])
                ->toArray()
        );
    }
}
