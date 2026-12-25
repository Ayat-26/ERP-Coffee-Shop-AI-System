<?php

namespace App\Http\Controllers\Api\V1\Inventory;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WarehouseController extends Controller
{
    /**
     * جلب المستودعات النشطة التابعة لفرع يملك المستخدم صلاحية التعامل فيه.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => [
                'required',
                'integer',
            ],
        ]);

        $user = $request->user();
        $companyId = (int) $user->company_id;
        $branchId = (int) $validated['branch_id'];

        if (!$companyId) {
            return response()->json([
                'status' => 'error',
                'message' => 'المستخدم غير مرتبط بشركة.',
            ], 403);
        }

        // التحقق من أن المستخدم يستطيع تنفيذ العمليات في الفرع.
        $branch = $user->branches()
            ->where('erp.branches.branch_id', $branchId)
            ->where('erp.branches.company_id', $companyId)
            ->where('erp.branches.is_active', true)
            ->wherePivot('can_transact', true)
            ->first();

        if (!$branch) {
            return response()->json([
                'status' => 'error',
                'message' => 'الفرع غير موجود أو لا تملك صلاحية التعامل معه.',
            ], 404);
        }

        // جلب المستودعات النشطة التابعة للشركة والفرع.
        $warehouses = Warehouse::query()
            ->where('company_id', $companyId)
            ->where('branch_id', $branchId)
            ->where('is_active', true)
            ->orderBy('warehouse_name')
            ->get([
                'warehouse_id',
                'company_id',
                'branch_id',
                'warehouse_code',
                'warehouse_name',
                'warehouse_type',
                'is_active',
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب المستودعات بنجاح.',
            'data' => [
                'items' => $warehouses,
            ],
        ]);
    }
}
