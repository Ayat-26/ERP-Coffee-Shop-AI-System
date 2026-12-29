<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    /**
     * عرض المدفوعات الخاصة بالشركة والفروع المسموح بها.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $companyId = (int) $user->company_id;
        $userId = (int) $user->user_id;

        $validated = $request->validate([
            'branch_id' => ['nullable', 'integer', 'min:1'],
            'payment_method' => ['nullable', 'string', 'max:50'],
            'status' => ['nullable', 'string', 'max:50'],
            'search' => ['nullable', 'string', 'max:100'],
            'date_from' => ['nullable', 'date'],
            'date_to' => [
                'nullable',
                'date',
                'after_or_equal:date_from',
            ],
            'per_page' => [
                'nullable',
                'integer',
                'min:1',
                'max:100',
            ],
        ]);

        $query = Payment::query()
            ->with([
                'order.branch',
                'receiver',
                'cashAccount',
                'bankAccount',
                'shift',
            ])
            ->whereHas('order', function ($orderQuery) use (
                $companyId,
                $userId,
                $validated
            ) {
                $orderQuery
                    ->where('company_id', $companyId)
                    ->whereIn('branch_id', function ($branchQuery) use ($userId) {
                        $branchQuery
                            ->select('branch_id')
                            ->from('erp.user_branch_access')
                            ->where('user_id', $userId)
                            ->where(function ($accessQuery) {
                                $accessQuery
                                    ->where('can_view', true)
                                    ->orWhere('can_transact', true);
                            });
                    });

                if (!empty($validated['branch_id'])) {
                    $orderQuery->where(
                        'branch_id',
                        $validated['branch_id']
                    );
                }
            });

        if (!empty($validated['payment_method'])) {
            $query->where(
                'payment_method',
                $validated['payment_method']
            );
        }

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($searchQuery) use ($search) {
                $searchQuery
                    ->where(
                        'transaction_reference',
                        'ILIKE',
                        "%{$search}%"
                    )
                    ->orWhereHas('order', function ($orderQuery) use ($search) {
                        $orderQuery->where(
                            'order_no',
                            'ILIKE',
                            "%{$search}%"
                        );
                    });
            });
        }

        if (!empty($validated['date_from'])) {
            $query->whereDate(
                'paid_at',
                '>=',
                $validated['date_from']
            );
        }

        if (!empty($validated['date_to'])) {
            $query->whereDate(
                'paid_at',
                '<=',
                $validated['date_to']
            );
        }

        $payments = $query
            ->orderByDesc('paid_at')
            ->orderByDesc('payment_id')
            ->paginate($validated['per_page'] ?? 15);

        return response()->json([
            'success' => true,
            'data' => $payments,
        ]);
    }

    /**
     * عرض تفاصيل دفعة واحدة.
     */
    public function show(
        Request $request,
        int $paymentId
    ): JsonResponse {
        $user = $request->user();

        $companyId = (int) $user->company_id;
        $userId = (int) $user->user_id;

        $payment = Payment::query()
            ->with([
                'order.branch',
                'order.customer',
                'order.cashier',
                'receiver',
                'cashAccount',
                'bankAccount',
                'shift',
                'refunds',
            ])
            ->where('payment_id', $paymentId)
            ->whereHas('order', function ($orderQuery) use (
                $companyId,
                $userId
            ) {
                $orderQuery
                    ->where('company_id', $companyId)
                    ->whereIn('branch_id', function ($branchQuery) use ($userId) {
                        $branchQuery
                            ->select('branch_id')
                            ->from('erp.user_branch_access')
                            ->where('user_id', $userId)
                            ->where(function ($accessQuery) {
                                $accessQuery
                                    ->where('can_view', true)
                                    ->orWhere('can_transact', true);
                            });
                    });
            })
            ->first();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'الدفعة غير موجودة أو ليس لديك صلاحية عرضها.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $payment,
        ]);
    }
}
