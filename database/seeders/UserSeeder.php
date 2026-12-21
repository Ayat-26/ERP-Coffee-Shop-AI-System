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
        // قراءة كلمات المرور من ملف البيئة
        $password = env('SEED_DEFAULT_USER_PASSWORD');
        $secondPassword = env('SEED_SECOND_USER_PASSWORD');
        $thirdPassword = env('SEED_THIRD_USER_PASSWORD');

        if (!is_string($password) || $password === '') {
            $this->command->error(
                'لم يتم تحديد كلمة مرور المستخدم الأول.'
            );
            return;
        }

        if (!is_string($secondPassword) || $secondPassword === '') {
            $this->command->error(
                'لم يتم تحديد كلمة مرور المستخدم الثاني.'
            );
            return;
        }

        if (!is_string($thirdPassword) || $thirdPassword === '') {
            $this->command->error(
                'لم يتم تحديد كلمة مرور المستخدم الثالث.'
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

        // المستخدم الأول
        $user = User::firstOrCreate(
            ['username' => 'admin'],
            [
                'company_id' => $company->company_id,
                'employee_id' => null,
                'email' => 'admin@coffee.example',
                'password_hash' => Hash::make($password),
                'is_active' => true,
                'mfa_enabled' => false,
            ]
        );

        if ((int) $user->company_id !== (int) $company->company_id) {
            $this->command->error(
                'المستخدم الأول يتبع شركة أخرى.'
            );
            return;
        }

        $user->roles()->syncWithoutDetaching([
            $role->role_id,
        ]);

        // المستخدم الثاني
        $secondUser = User::firstOrCreate(
            ['username' => 'monabhiayat'],
            [
                'company_id' => $company->company_id,
                'employee_id' => null,
                'email' => 'monabhiayat@gmail.com',
                'password_hash' => Hash::make($secondPassword),
                'is_active' => true,
                'mfa_enabled' => false,
            ]
        );

        if ((int) $secondUser->company_id !== (int) $company->company_id) {
            $this->command->error(
                'المستخدم الثاني يتبع شركة أخرى.'
            );
            return;
        }

        $secondUser->roles()->syncWithoutDetaching([
            $role->role_id,
        ]);

        // المستخدم الثالث
        $thirdUser = User::firstOrCreate(
            ['username' => 'ayatalmonabhi4'],
            [
                'company_id' => $company->company_id,
                'employee_id' => null,
                'email' => 'ayatalmonabhi4@gmail.com',
                'password_hash' => Hash::make($thirdPassword),
                'is_active' => true,
                'mfa_enabled' => false,
            ]
        );

        if ((int) $thirdUser->company_id !== (int) $company->company_id) {
            $this->command->error(
                'المستخدم الثالث يتبع شركة أخرى.'
            );
            return;
        }

        $thirdUser->roles()->syncWithoutDetaching([
            $role->role_id,
        ]);

        $this->command->info(
            'تم تجهيز حسابات مديري النظام.'
        );

        // عرض بيانات المستخدمين
        $this->command->newLine();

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
                [
                    $secondUser->user_id,
                    $secondUser->username,
                    $secondUser->email,
                    $company->legal_name,
                    $secondUser->is_active ? 'نشط' : 'غير نشط',
                    $role->role_name,
                ],
                [
                    $thirdUser->user_id,
                    $thirdUser->username,
                    $thirdUser->email,
                    $company->legal_name,
                    $thirdUser->is_active ? 'نشط' : 'غير نشط',
                    $role->role_name,
                ],
            ]
        );
    }
}
