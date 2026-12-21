<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\Company;
use App\Models\User;
use App\Models\Role;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // قراءة كلمة المرور من ملف البيئة
        $password = env('SEED_DEFAULT_USER_PASSWORD');

        if (!is_string($password) || $password === '') {
            $this->command->error(
                'لم يتم تحديد كلمة مرور المستخدم التجريبي في ملف البيئة.'
            );

            return;
        }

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

        // البحث عن دور مدير النظام
        $role = Role::where(
            'company_id',
            $company->company_id
        )->where(
            'role_name',
            'مدير النظام'
        )->first();

        if (!$role) {
            $this->command->error(
                'لم يتم العثور على دور مدير النظام. يرجى تشغيل RoleSeeder أولًا.'
            );

            return;
        }

        // إنشاء المستخدم أو جلبه إذا كان موجودًا
        $user = User::firstOrCreate(
            [
                'username' => 'admin',
            ],
            [
                'company_id' => $company->company_id,
                'employee_id' => null,
                'email' => 'admin@coffee.example',
                'password_hash' => Hash::make($password),
                'is_active' => true,
                'mfa_enabled' => false,
            ]
        );

        $this->command->info(
            $user->wasRecentlyCreated
                ? 'تمت إضافة المستخدم بنجاح.'
                : 'المستخدم موجود مسبقًا، لم تتم إضافة سجل مكرر.'
        );

        // التأكد من أن المستخدم تابع للشركة المحددة
        if ((int) $user->company_id !== (int) $company->company_id) {
            $this->command->error(
                'اسم المستخدم موجود مسبقًا ويتبع شركة أخرى.'
            );

            return;
        }

        // ربط المستخدم بدور مدير النظام
        $user->roles()->syncWithoutDetaching([
            $role->role_id,
        ]);

        $this->command->info(
            'تم ربط المستخدم بدور مدير النظام.'
        );

        // عرض بيانات المستخدم
        $this->command->newLine();

        $this->command->info('بيانات المستخدم');

        $this->command->table(
            [
                'رقم المستخدم',
                'اسم المستخدم',
                'البريد الإلكتروني',
                'الشركة',
                'الحالة',
                'الدور',
            ],
            [
                [
                    $user->user_id,
                    $user->username,
                    $user->email,
                    $company->legal_name,
                    $user->is_active ? 'نشط' : 'غير نشط',
                    $role->role_name,
                ],
            ]
        );
    }
}
