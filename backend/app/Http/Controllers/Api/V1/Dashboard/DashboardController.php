<?php

namespace App\Http\Controllers\Api\V1\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\ActivityLog;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * آخر الطلبات
     * GET /api/v1/dashboard/recent-orders
     */
    public function recentOrders(): JsonResponse
    {
        $companyId = auth()->user()->company_id;

        $orders = Order::where('company_id', $companyId)
            ->with(['customer:customer_id,customer_name', 'branch:branch_id,branch_name'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn ($o) => [
                'order_id'      => $o->order_id,
                'order_number'  => $o->order_number,
                'customer_name' => $o->customer?->customer_name,
                'branch_name'   => $o->branch?->branch_name,
                'total_amount'  => (float) $o->total_amount,
                'status'        => $o->status,
                'payment_status'=> $o->payment_status,
                'created_at'    => $o->created_at?->toISOString(),
            ]);

        return response()->json([
            'status' => 'success',
            'data'   => $orders,
        ]);
    }

    /**
     * النشاطات الأخيرة
     * GET /api/v1/dashboard/recent-activity
     */
    public function recentActivity(): JsonResponse
    {
        $companyId = auth()->user()->company_id;

        $logs = ActivityLog::where('company_id', $companyId)
            ->with('user:user_id,username')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn ($l) => [
                'log_id'     => $l->log_id,
                'action'     => $l->action,
                'description'=> $l->description,
                'user_name'  => $l->user?->username,
                'created_at' => $l->created_at?->toISOString(),
            ]);

        return response()->json([
            'status' => 'success',
            'data'   => $logs,
        ]);
    }
}