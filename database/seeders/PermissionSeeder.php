<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Permission;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        // قائمة الصلاحيات الأساسية للنظام
        $permissions = [
            [
                'permission_key' => 'dashboard.view',
                'description' => 'عرض لوحة التحكم',
            ],
            [
                'permission_key' => 'companies.view',
                'description' => 'عرض بيانات الشركات',
            ],
            [
                'permission_key' => 'branches.view',
                'description' => 'عرض الفروع',
            ],
            [
                'permission_key' => 'branches.create',
                'description' => 'إضافة فروع جديدة',
            ],
            [
                'permission_key' => 'branches.update',
                'description' => 'تعديل بيانات الفروع',
            ],
            [
                'permission_key' => 'users.view',
                'description' => 'عرض المستخدمين',
            ],
            [
                'permission_key' => 'users.create',
                'description' => 'إضافة مستخدمين جدد',
            ],
            [
                'permission_key' => 'users.update',
                'description' => 'تعديل بيانات المستخدمين',
            ],
            [
                'permission_key' => 'roles.view',
                'description' => 'عرض الأدوار',
            ],
            [
                'permission_key' => 'roles.manage',
                'description' => 'إدارة الأدوار والصلاحيات',
            ],
            [
                'permission_key' => 'inventory.view',
                'description' => 'عرض المخزون',
            ],
            [
                'permission_key' => 'inventory.manage',
                'description' => 'إدارة المخزون',
            ],
            [
                'permission_key' => 'orders.view',
                'description' => 'عرض الطلبات',
            ],
            [
                'permission_key' => 'orders.manage',
                'description' => 'إدارة الطلبات',
            ],
            [
                'permission_key' => 'reports.view',
                'description' => 'عرض التقارير',
            ],
            [
                'permission_key' => 'reports.generate',
                'description' => 'إنشاء التقارير',
            ],
        ];

        foreach ($permissions as $permissionData) {

            $permission = Permission::firstOrCreate(
                [
                    'permission_key' => $permissionData['permission_key'],
                ],
                [
                    'description' => $permissionData['description'],
                ]
            );

            $this->command->info(
                $permission->wasRecentlyCreated
                    ? "تمت إضافة الصلاحية: {$permission->permission_key}"
                    : "الصلاحية موجودة مسبقًا: {$permission->permission_key}"
            );
        }

        $this->command->newLine();

        $this->command->info('قائمة الصلاحيات');

        $this->command->table(
            [
                'رقم الصلاحية',
                'رمز الصلاحية',
                'الوصف',
            ],
            Permission::orderBy('permission_id')
                ->get()
                ->map(fn ($permission) => [
                    $permission->permission_id,
                    $permission->permission_key,
                    $permission->description,
                ])
                ->toArray()
        );
    }
}
