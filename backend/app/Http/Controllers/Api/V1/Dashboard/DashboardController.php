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
            ->with([
                'customer:customer_id,customer_name',
                'branch:branch_id,branch_name',
            ])
            ->withSum([
                'payments as paid_amount_base' => function ($query) {
                    $query->where('status', 'COMPLETED');
                },
            ], 'amount_base')
            ->orderByDesc('ordered_at')
            ->limit(10)
            ->get()
            ->map(function ($order) {
                $total = (float) $order->total_base;
                $paid = (float) ($order->paid_amount_base ?? 0);

                if ($paid > 0 && $paid >= $total) {
                    $paymentStatus = 'paid';
                } elseif ($paid > 0) {
                    $paymentStatus = 'partial';
                } else {
                    $paymentStatus = 'unpaid';
                }

                return [
                    'order_id' => $order->order_id,
                    'order_number' => $order->order_no,
                    'customer_name' => $order->customer?->customer_name,
                    'branch_name' => $order->branch?->branch_name,
                    'total_amount' => $total,
                    'status' => $order->status,
                    'payment_status' => $paymentStatus,
                    'created_at' => $order->ordered_at?->toISOString(),
                ];
            });

        return response()->json([
            'status' => 'success',
            'data' => $orders,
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
            ->map(fn ($log) => [
                'log_id' => $log->log_id,
                'action' => $log->action,
                'description' => $log->description,
                'user_name' => $log->user?->username,
                'created_at' => $log->created_at?->toISOString(),
            ]);

        return response()->json([
            'status' => 'success',
            'data' => $logs,
        ]);
    }
}
