<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\CashMovement;
use App\Models\Employee;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PosSession;
use App\Services\Invoice\InvoiceIssuanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Throwable;

class PosPaymentController extends Controller
{
    private const SCALE = 8;

    /**
     * تسجيل دفعة نقدية لطلب بيع.
     *
     * amount_received: المبلغ الذي سلّمه العميل.
     * idempotency_key: UUID فريد لكل محاولة دفع.
     */
    public function store(
        Request $request,
        int $orderId
    ): JsonResponse {
        $validated = $request->validate([
            'amount_received' => [
                'required',
                'numeric',
                'gt:0',
                'regex:/^\d{1,14}(\.\d{1,4})?$/',
            ],
            'idempotency_key' => [
                'required',
                'uuid',
            ],
        ]);

        $user = $request->user();

        $companyId = (int) $user->company_id;
        $userId = (int) $user->user_id;

        try {
            $result = DB::transaction(function () use (
                $validated,
                $companyId,
                $userId,
                $user,
                $orderId
            ) {
                /*
                 * 1. قفل الطلب والتحقق من ملكيته للشركة.
                 */
                $order = Order::query()
                    ->where('order_id', $orderId)
                    ->where('company_id', $companyId)
                    ->lockForUpdate()
                    ->first();

                if (!$order) {
                    throw ValidationException::withMessages([
                        'order_id' => [
                            'طلب البيع غير موجود في هذه الشركة.',
                        ],
                    ]);
                }

                /*
                 * 2. التحقق من صلاحية المستخدم للفرع.
                 */
                $hasAccess = DB::table('erp.user_branch_access')
                    ->where('user_id', $userId)
                    ->where('branch_id', $order->branch_id)
                    ->where('can_transact', true)
                    ->exists();

                if (!$hasAccess) {
                    throw ValidationException::withMessages([
                        'order_id' => [
                            'ليس لديك صلاحية تسجيل دفعات في هذا الفرع.',
                        ],
                    ]);
                }

                /*
                 * 3. منع الدفع للطلبات الملغاة أو المكتملة.
                 */
                if (in_array($order->status, ['CANCELLED', 'COMPLETED'], true)) {
                    throw ValidationException::withMessages([
                        'order_id' => [
                            'لا يمكن تسجيل دفعة لطلب ملغى أو مكتمل.',
                        ],
                    ]);
                }

                /*
                 * 4. التحقق من الموظف المرتبط بالمستخدم.
                 */
                if (empty($user->employee_id)) {
                    throw ValidationException::withMessages([
                        'employee' => [
                            'المستخدم الحالي غير مرتبط بموظف.',
                        ],
                    ]);
                }

                $employee = Employee::query()
                    ->where('employee_id', $user->employee_id)
                    ->where('company_id', $companyId)
                    ->where('employment_status', 'ACTIVE')
                    ->whereNull('termination_date')
                    ->first();

                if (!$employee) {
                    throw ValidationException::withMessages([
                        'employee' => [
                            'الموظف غير موجود أو غير نشط.',
                        ],
                    ]);
                }

                /*
                 * 5. التحقق من جلسة نقطة البيع والجهاز.
                 */
                $session = PosSession::query()
                    ->where('session_id', $order->pos_session_id)
                    ->lockForUpdate()
                    ->first();

                if (!$session || $session->status !== 'OPEN' || $session->closed_at !== null) {
                    throw ValidationException::withMessages([
                        'session' => [
                            'جلسة نقطة البيع مغلقة أو غير موجودة.',
                        ],
                    ]);
                }

              $terminal = DB::table('erp.pos_terminals')
    ->where('terminal_id', $session->terminal_id)
    ->where('company_id', $companyId)
    ->where('branch_id', $order->branch_id)
    ->where('is_active', true)
    ->lockForUpdate()
    ->first();

                if (!$terminal) {
                    throw ValidationException::withMessages([
                        'terminal' => [
                            'جهاز نقطة البيع غير نشط أو لا يتبع فرع الطلب.',
                        ],
                    ]);
                }

                /*
                 * 6. تحديد الوردية والتحقق منها إن وجدت.
                 */
                $shiftId = $order->shift_id ?: $session->shift_id;

                if ($shiftId) {
                    $shift = DB::table('erp.shifts')
                        ->where('shift_id', $shiftId)
                        ->lockForUpdate()
                        ->first();

                    if (
                        !$shift ||
                        $shift->status !== 'OPEN' ||
                        (int) $shift->company_id !== $companyId ||
                        (int) $shift->branch_id !== (int) $order->branch_id ||
                        (int) $shift->employee_id !== (int) $employee->employee_id
                    ) {
                        throw ValidationException::withMessages([
                            'shift' => [
                                'الوردية المرتبطة بالطلب غير صالحة أو مغلقة أو لا تخص الموظف الحالي.',
                            ],
                        ]);
                    }
                }

                /*
                 * 7. التحقق من عملة الطلب.
                 */
                $currency = DB::table('erp.currencies')
                    ->where('currency_code', trim($order->currency_code))
                    ->where('is_active', true)
                    ->first();

                if (!$currency) {
                    throw ValidationException::withMessages([
                        'currency' => [
                            'عملة الطلب غير موجودة أو غير نشطة.',
                        ],
                    ]);
                }

                $decimalPlaces = max(
                    0,
                    min(4, (int) $currency->decimal_places)
                );

                $receivedAmount = (string) $validated['amount_received'];

                /*
                 * التأكد من أن المبلغ لا يتجاوز دقة العملة.
                 */
                $normalizedReceived = bcadd(
                    $receivedAmount,
                    '0',
                    $decimalPlaces
                );

                if (
                    bccomp(
                        $receivedAmount,
                        $normalizedReceived,
                        self::SCALE
                    ) !== 0
                ) {
                    throw ValidationException::withMessages([
                        'amount_received' => [
                            "عدد المنازل العشرية المسموح به لهذه العملة هو {$decimalPlaces}.",
                        ],
                    ]);
                }

                /*
                 * 8. التحقق من مفتاح منع تكرار العملية.
                 *
                 * نخزن المبلغ المستلم مع المفتاح حتى نستطيع
                 * إعادة نفس نتيجة الباقي عند إعادة إرسال الطلب.
                 */
                $idempotencyKey = strtolower(
                    $validated['idempotency_key']
                );

                $transactionReference = implode('|', [
                    'POS-CASH',
                    $idempotencyKey,
                    $normalizedReceived,
                ]);

                $referencePrefix = 'POS-CASH|' . $idempotencyKey . '|';

                $existingPayment = Payment::query()
                    ->where('order_id', $order->order_id)
                    ->where('transaction_reference', 'like', $referencePrefix . '%')
                    ->first();

                if ($existingPayment) {
                    if (
                        $existingPayment->transaction_reference !==
                        $transactionReference
                    ) {
                        throw ValidationException::withMessages([
                            'idempotency_key' => [
                                'تم استخدام مفتاح العملية نفسه بمبلغ مختلف.',
                            ],
                        ]);
                    }

                    $changeAmount = bcsub(
                        $normalizedReceived,
                        (string) $existingPayment->amount_tx,
                        $decimalPlaces
                    );

                    $paidAmount = DB::table('erp.payments')
                        ->where('order_id', $order->order_id)
                        ->where('status', 'COMPLETED')
                        ->sum('amount_tx');

                    $remainingAmount = bcsub(
                        (string) $order->total_tx,
                        (string) $paidAmount,
                        $decimalPlaces
                    );

if (
    $order->status === 'DRAFT' &&
    bccomp(
        (string) $paidAmount,
        (string) $order->total_tx,
        $decimalPlaces
    ) >= 0
) {
    $order->status = 'CONFIRMED';
    $order->save();
}

if ($order->status === 'CONFIRMED') {
    app(InvoiceIssuanceService::class)->issueForOrder($order);
}

                    return [
                        'duplicate' => true,
                        'payment' => $existingPayment,
                        'received_amount' => $normalizedReceived,
                        'change_amount' => $changeAmount,
                        'paid_amount' => (string) $paidAmount,
                        'remaining_amount' => $remainingAmount,
                    ];
                }

                /*
                 * 9. حساب المبلغ المدفوع سابقًا والرصيد المتبقي.
                 */
                $paidAmount = DB::table('erp.payments')
                    ->where('order_id', $order->order_id)
                    ->where('status', 'COMPLETED')
                    ->sum('amount_tx');

                $remainingAmount = bcsub(
                    (string) $order->total_tx,
                    (string) $paidAmount,
                    $decimalPlaces
                );

                if (bccomp($remainingAmount, '0', $decimalPlaces) <= 0) {
                    throw ValidationException::withMessages([
                        'amount_received' => [
                            'الطلب مسدد بالكامل ولا يوجد مبلغ مستحق.',
                        ],
                    ]);
                }

                /*
                 * 10. حساب قيمة الدفعة والباقي.
                 */
                if (
                    bccomp(
                        $normalizedReceived,
                        $remainingAmount,
                        $decimalPlaces
                    ) >= 0
                ) {
                    $paymentAmount = $remainingAmount;

                    $changeAmount = bcsub(
                        $normalizedReceived,
                        $remainingAmount,
                        $decimalPlaces
                    );
                } else {
                    $paymentAmount = $normalizedReceived;
                    $changeAmount = '0';
                }

                $newPaidAmount = bcadd(
                    (string) $paidAmount,
                    $paymentAmount,
                    $decimalPlaces
                );

                $newRemainingAmount = bcsub(
                    (string) $order->total_tx,
                    $newPaidAmount,
                    $decimalPlaces
                );

                /*
                 * 11. العثور على درج الصندوق المرتبط بالجهاز.
                 *
                 * الربط الحالي يعتمد على:
                 * الشركة + الفرع + تطابق register_code مع terminal_code.
                 */
               /*
 * 11. تحديد درج الصندوق المرتبط مباشرة بجهاز نقطة البيع.
 *
 * يعتمد الربط على cash_register_id المحفوظ في الجهاز،
 * مع التحقق من الشركة والفرع والحالة والعملة.
 */

// التأكد من أن الجهاز مرتبط بدرج صندوق.
if (empty($terminal->cash_register_id)) {
    throw ValidationException::withMessages([
        'cash_register' => [
            'لا يوجد درج صندوق مرتبط بجهاز نقطة البيع.',
        ],
    ]);
}

$register = DB::table('erp.cash_registers as cr')
    ->join(
        'erp.cash_accounts as ca',
        'ca.cash_account_id',
        '=',
        'cr.cash_account_id'
    )
    // درج الصندوق المحدد للجهاز نفسه.
    ->where(
        'cr.cash_register_id',
        $terminal->cash_register_id
    )

    // التحقق من الشركة.
    ->where('cr.company_id', $companyId)
    ->where('ca.company_id', $companyId)

    // التحقق من الفرع.
    ->where('cr.branch_id', $order->branch_id)
    ->where('cr.branch_id', $terminal->branch_id)
    ->where('ca.branch_id', $order->branch_id)

    // التحقق من نشاط درج الصندوق والحساب النقدي.
    ->where('cr.is_active', true)
    ->where('ca.is_active', true)

    // التحقق من توافق العملة مع عملة الطلب.
    ->where(
        'ca.currency_code',
        trim((string) $order->currency_code)
    )

    ->select([
        'cr.cash_register_id',
        'cr.register_code',
        'cr.register_name',
        'ca.cash_account_id',
        'ca.cash_name',
        'ca.currency_code',
    ])
    ->lockForUpdate()
    ->first();

if (!$register) {
    throw ValidationException::withMessages([
        'cash_register' => [
            'درج الصندوق المرتبط بجهاز نقطة البيع غير صالح أو غير نشط أو لا يتوافق مع فرع الطلب أو عملته.',
        ],
    ]);
}

                /*
                 * 12. حساب قيمة الدفعة بالعملة الأساسية.
                 */
                $exchangeRate = (string) $order->exchange_rate_to_base;

                if (bccomp($exchangeRate, '0', self::SCALE) <= 0) {
                    throw ValidationException::withMessages([
                        'exchange_rate' => [
                            'سعر الصرف المسجل في الطلب غير صالح.',
                        ],
                    ]);
                }

                $amountBase = bcmul(
                    $paymentAmount,
                    $exchangeRate,
                    4
                );

                /*
                 * 13. إنشاء الدفعة النقدية.
                 */
                $payment = Payment::query()->create([
                    'order_id' => $order->order_id,
                    'shift_id' => $shiftId,
                    'cash_account_id' => $register->cash_account_id,
                    'bank_account_id' => null,
                    'payment_method' => 'CASH',
                    'currency_code' => $order->currency_code,
                    'exchange_rate_to_base' => $exchangeRate,
                    'amount_tx' => $paymentAmount,
                    'amount_base' => $amountBase,
                    'transaction_reference' => $transactionReference,
                    'status' => 'COMPLETED',
                    'received_by' => $employee->employee_id,
                    'paid_at' => now(),
                ]);

                /*
                 * 14. تسجيل حركة دخول النقد إلى الصندوق.
                 *
                 * نسجل صافي المبلغ بعد إعادة الباقي.
                 */
                $cashMovement = CashMovement::query()->create([
                    'cash_account_id' => $register->cash_account_id,
                    'shift_id' => $shiftId,
                    'movement_type' => 'SALE',
                    'amount' => $paymentAmount,
                    'reference_type' => 'PAYMENT',
                    'reference_id' => $payment->payment_id,
                    'description' => 'POS cash payment for order ' . $order->order_no,
                    'created_by' => $userId,
                ]);
if (
    $order->status === 'DRAFT' &&
    bccomp(
        $newRemainingAmount,
        '0',
        $decimalPlaces
    ) <= 0
) {
    $order->status = 'CONFIRMED';
    $order->save();
}

if ($order->status === 'CONFIRMED') {
    app(InvoiceIssuanceService::class)->issueForOrder($order);
}

                return [
                    'duplicate' => false,
                    'payment' => $payment,
                    'cash_movement' => $cashMovement,
                    'received_amount' => $normalizedReceived,
                    'payment_amount' => $paymentAmount,
                    'change_amount' => $changeAmount,
                    'paid_amount' => $newPaidAmount,
                    'remaining_amount' => $newRemainingAmount,
                ];
            }, 3);

            return response()->json([
                'success' => true,
                'message' => $result['duplicate']
                    ? 'تم التعرف على عملية الدفع السابقة، ولم تُسجل دفعة جديدة.'
                    : 'تم تسجيل الدفعة النقدية بنجاح.',
                'data' => $result,
            ], $result['duplicate'] ? 200 : 201);

        } catch (ValidationException $exception) {
            throw $exception;

        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'success' => false,
                'message' => 'تعذر تسجيل الدفعة النقدية. تحقق من البيانات وحاول مرة أخرى.',
            ], 500);
        }
    }
}
