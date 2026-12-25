<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PosOrderStatusController extends Controller
{
    /**
     * تغيير حالة طلب نقطة البيع.
     */
    public function update(Request $request, int $orderId): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                'in:CONFIRMED,PREPARING,READY,COMPLETED,CANCELLED',
            ],
        ]);

        $user = $request->user();

        $order = DB::transaction(function () use (
            $user,
            $orderId,
            $validated
        ) {
            // جلب الطلب وقفل السجل لمنع التعديلات المتزامنة.
            $order = Order::query()
                ->where('company_id', $user->company_id)
                ->where('order_id', $orderId)
                ->lockForUpdate()
                ->firstOrFail();

            // التحقق من صلاحية المستخدم على فرع الطلب.
            $hasAccess = DB::table('erp.user_branch_access')
                ->where('user_id', $user->user_id)
                ->where('branch_id', $order->branch_id)
                ->where('can_transact', true)
                ->exists();

            if (!$hasAccess) {
                abort(403, 'ليس لديك صلاحية تنفيذ عمليات على فرع هذا الطلب.');
            }

            // الانتقالات المسموح بها.
            $allowedTransitions = [
                'DRAFT' => [
                    'CONFIRMED',
                    'CANCELLED',
                ],
                'CONFIRMED' => [
                    'PREPARING',
                    'CANCELLED',
                ],
                'PREPARING' => [
                    'READY',
                ],
                'READY' => [
                    'COMPLETED',
                ],
            ];

            $currentStatus = $order->status;
            $newStatus = $validated['status'];

            if (!in_array(
                $newStatus,
                $allowedTransitions[$currentStatus] ?? [],
                true
            )) {
                abort(
                    422,
                    "لا يمكن الانتقال من الحالة {$currentStatus} إلى {$newStatus}."
                );
            }

            // لا نسمح بإلغاء طلب له دفعات مكتملة قبل تنفيذ الاسترجاع.
            if ($newStatus === 'CANCELLED') {
                $hasCompletedPayment = DB::table('erp.payments')
                    ->where('order_id', $order->order_id)
                    ->where('status', 'COMPLETED')
                    ->exists();

                if ($hasCompletedPayment) {
                    abort(
                        422,
                        'لا يمكن إلغاء الطلب لوجود دفعة مكتملة. يجب تنفيذ الاسترجاع النقدي أولاً.'
                    );
                }
            }

            // لا نسمح بإكمال الطلب قبل سداد كامل المبلغ.
            if ($newStatus === 'COMPLETED') {
                $paidAmount = DB::table('erp.payments')
                    ->where('order_id', $order->order_id)
                    ->where('status', 'COMPLETED')
                    ->sum('amount_tx');

                if (bccomp(
                    (string) $paidAmount,
                    (string) $order->total_tx,
                    4
                ) < 0) {
                    abort(
                        422,
                        'لا يمكن إكمال الطلب قبل سداد كامل المبلغ.'
                    );
                }
            }

            $order->status = $newStatus;

            if ($newStatus === 'COMPLETED') {
                $order->completed_at = now();
            }

            if ($newStatus === 'CANCELLED') {
                $order->cancelled_at = now();
            }

            $order->save();

            return $order;
        });

        $order->load([
            'branch',
            'customer',
            'cashier',
            'posSession',
            'items.variant.product',
            'payments',
            'discounts.discount',
            'taxes.taxRate',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث حالة الطلب بنجاح.',
            'data' => $order,
        ]);
    }
}
