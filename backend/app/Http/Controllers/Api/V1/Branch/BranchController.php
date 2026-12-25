<?php

namespace App\Http\Controllers\Api\V1\Branch;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BranchController extends Controller
{
    /**
     * جلب الفروع النشطة التي يملك المستخدم صلاحية تنفيذ العمليات فيها.
     */
    public function availableForTransactions(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        if (!$companyId) {
            return response()->json([
                'status' => 'error',
                'message' => 'المستخدم غير مرتبط بشركة.',
            ], 403);
        }

        $branches = $user->branches()
            ->where('erp.branches.company_id', $companyId)
            ->where('erp.branches.is_active', true)
            ->wherePivot('can_transact', true)
            ->orderBy('erp.branches.branch_name')
            ->get([
                'erp.branches.branch_id',
                'erp.branches.company_id',
                'erp.branches.branch_code',
                'erp.branches.branch_name',
                'erp.branches.city',
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب الفروع المتاحة بنجاح.',
            'data' => [
                'items' => $branches,
            ],
        ]);
    }
}
