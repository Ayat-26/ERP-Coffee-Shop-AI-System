<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Company;
use App\Models\User;
use App\Models\Branch;

class UserBranchAccessSeeder extends Seeder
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

        // البحث عن المستخدم المسؤول
        $user = User::where(
            'username',
            'admin'
        )->where(
            'company_id',
            $company->company_id
        )->first();

        if (!$user) {
            $this->command->error(
                'لم يتم العثور على المستخدم المسؤول. يرجى تشغيل UserSeeder أولًا.'
            );

            return;
        }

        // جلب فروع الشركة
        $branches = Branch::where(
            'company_id',
            $company->company_id
        )->orderBy('branch_id')->get();

        if ($branches->isEmpty()) {
            $this->command->error(
                'لا توجد فروع لهذه الشركة. يرجى تشغيل BranchSeeder أولًا.'
            );

            return;
        }

        // منح المستخدم صلاحيات الوصول إلى الفروع
        foreach ($branches as $branch) {

            DB::table('erp.user_branch_access')->updateOrInsert(
                [
                    'user_id' => $user->user_id,
                    'branch_id' => $branch->branch_id,
                ],
                [
                    'can_view' => true,
                    'can_transact' => true,
                ]
            );

            $this->command->info(
                "تم ضبط صلاحيات المستخدم للفرع: {$branch->branch_name}"
            );
        }

        // عرض الصلاحيات المسجلة
        $accessList = DB::table('erp.user_branch_access as uba')
            ->join(
                'erp.branches as b',
                'uba.branch_id',
                '=',
                'b.branch_id'
            )
            ->where('uba.user_id', $user->user_id)
            ->select(
                'b.branch_id',
                'b.branch_code',
                'b.branch_name',
                'uba.can_view',
                'uba.can_transact'
            )
            ->orderBy('b.branch_id')
            ->get();

        $this->command->newLine();

        $this->command->info(
            'صلاحيات الوصول إلى الفروع للمستخدم: ' . $user->username
        );

        $this->command->table(
            [
                'رقم الفرع',
                'رمز الفرع',
                'اسم الفرع',
                'صلاحية العرض',
                'صلاحية تنفيذ العمليات',
            ],
            $accessList->map(fn ($access) => [
                $access->branch_id,
                $access->branch_code,
                $access->branch_name,
                $access->can_view ? 'مسموح' : 'غير مسموح',
                $access->can_transact ? 'مسموح' : 'غير مسموح',
            ])->toArray()
        );
    }
}
