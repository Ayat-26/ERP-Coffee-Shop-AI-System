<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\Discount;
use App\Models\Employee;
use App\Models\Order;
use App\Models\OrderDiscount;
use App\Models\OrderItem;
use App\Models\OrderTax;
use App\Models\PosSession;
use App\Models\TaxRate;
use App\Services\Product\DocumentNumberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Models\CafeTable;
use Throwable;

class PosOrderController extends Controller
{
    private const DOCUMENT_TYPE = 'POS_ORDER';
    private const DOCUMENT_PREFIX = 'POS';
    private const INTERNAL_SCALE = 8;

    /**
     * عرض طلبات البيع الخاصة بالشركة والفروع المسموح بها.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        $validated = $request->validate([
            'branch_id' => ['nullable', 'integer', 'min:1'],
            'status' => [
                'nullable',
                'string',
                'in:DRAFT,CONFIRMED,PREPARING,READY,COMPLETED,CANCELLED',
            ],
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
           

        ]);

        $accessibleBranches = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->select('branch_id');

        $query = Order::query()
            ->where('company_id', $companyId)
            ->whereIn('branch_id', $accessibleBranches)
            ->with([
                'branch',
                'customer',
                'cashier',
                'posSession.terminal',
                'items.variant.product',
                'payments',
            ]);

        if (!empty($validated['branch_id'])) {
            $query->where('branch_id', $validated['branch_id']);
        }

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->where('order_no', 'ILIKE', "%{$search}%")
                    ->orWhere('notes', 'ILIKE', "%{$search}%");
            });
        }

        $orders = $query
            ->orderByDesc('ordered_at')
            ->orderByDesc('order_id')
            ->paginate($validated['per_page'] ?? 15);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    /**
     * إنشاء طلب بيع جديد بحالة DRAFT.
     */
    public function store(
        Request $request,
        DocumentNumberService $documentNumberService
    ): JsonResponse {
        $user = $request->user();

        $companyId = (int) $user->company_id;
        $userId = (int) $user->user_id;

        $validated = $request->validate([
            'session_id' => [
                'required',
                'integer',
                'min:1',
            ],

           'customer_id' => [
    'nullable',
    'required_if:order_type,DELIVERY',
    'integer',
    'min:1',
],

            'notes' => [
                'nullable',
                'string',
                'max:2000',
            ],

            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'order_type' => [
    'required',
    'string',
    'in:DINE_IN,TAKEAWAY,DELIVERY',
],

'table_id' => [
    'nullable',
    'required_if:order_type,DINE_IN',
    'prohibited_unless:order_type,DINE_IN',
    'integer',
    'min:1',
],

            'items.*.variant_id' => [
                'required',
                'integer',
                'min:1',
            ],

            'items.*.quantity' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,3',
            ],

            'items.*.notes' => [
                'nullable',
                'string',
                'max:500',
            ],

            'discount_ids' => [
                'nullable',
                'array',
            ],

            'discount_ids.*' => [
                'required',
                'integer',
                'min:1',
                'distinct',
            ],

            'tax_rate_ids' => [
                'nullable',
                'array',
            ],

            'tax_rate_ids.*' => [
                'required',
                'integer',
                'min:1',
                'distinct',
            ],
        ]);

        try {
            $order = DB::transaction(function () use (
                $validated,
                $companyId,
                $userId,
                $user,
                $documentNumberService
            ) {
                /*
                 * 1. التحقق من الموظف المرتبط بالمستخدم.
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
                    ->first();

                if (!$employee) {
                    throw ValidationException::withMessages([
                        'employee' => [
                            'الموظف المرتبط بالمستخدم غير موجود في الشركة.',
                        ],
                    ]);
                }

                /*
                 * 2. قفل جلسة نقطة البيع والتحقق منها.
                 */
                $session = PosSession::query()
                    ->with('terminal')
                    ->where('session_id', $validated['session_id'])
                    ->lockForUpdate()
                    ->first();

                if (
                    !$session ||
                    !$session->terminal ||
                    (int) $session->terminal->company_id !== $companyId
                ) {
                    throw ValidationException::withMessages([
                        'session_id' => [
                            'جلسة نقطة البيع غير موجودة.',
                        ],
                    ]);
                }

                if (
                    $session->status !== 'OPEN' ||
                    $session->closed_at !== null
                ) {
                    throw ValidationException::withMessages([
                        'session_id' => [
                            'جلسة نقطة البيع مغلقة.',
                        ],
                    ]);
                }

                if (!$session->terminal->is_active) {
                    throw ValidationException::withMessages([
                        'session_id' => [
                            'جهاز نقطة البيع غير نشط.',
                        ],
                    ]);
                }

                $branchId = (int) $session->terminal->branch_id;

                /*
 * التحقق من الطاولة عند اختيار DINE_IN.
 */
$tableId = null;

if ($validated['order_type'] === 'DINE_IN') {
    $table = CafeTable::query()
        ->where('table_id', $validated['table_id'])
        ->where('branch_id', $branchId)
        ->where('status', 'AVAILABLE')
        ->lockForUpdate()
        ->first();

    if (!$table) {
        throw ValidationException::withMessages([
            'table_id' => [
                'الطاولة غير متاحة أو لا تتبع فرع جلسة نقطة البيع الحالية.',
            ],
        ]);
    }

    $tableId = (int) $table->table_id;
}

                /*
                 * 3. التحقق من صلاحية المستخدم للمعاملة في الفرع.
                 */
                $hasAccess = DB::table('erp.user_branch_access')
                    ->where('user_id', $userId)
                    ->where('branch_id', $branchId)
                    ->where('can_transact', true)
                    ->exists();

                if (!$hasAccess) {
                    throw ValidationException::withMessages([
                        'session_id' => [
                            'ليس لديك صلاحية تنفيذ عمليات بيع في هذا الفرع.',
                        ],
                    ]);
                }

                /*
                 * 4. التحقق من الوردية المرتبطة بالجلسة.
                 */
                $shiftId = $session->shift_id;

                if ($shiftId) {
                    $shift = DB::table('erp.shifts')
                        ->where('shift_id', $shiftId)
                        ->lockForUpdate()
                        ->first();

                    if (
                        !$shift ||
                        $shift->status !== 'OPEN' ||
                        (int) $shift->company_id !== $companyId ||
                        (int) $shift->branch_id !== $branchId ||
                        (int) $shift->employee_id !== (int) $employee->employee_id
                    ) {
                        throw ValidationException::withMessages([
                            'session_id' => [
                                'الوردية المرتبطة بالجلسة غير صالحة أو لا تخص الموظف الحالي.',
                            ],
                        ]);
                    }
                }

                /*
                 * 5. تحديد الوقت والمنطقة الزمنية للشركة.
                 */
                $company = DB::table('erp.companies')
                    ->where('company_id', $companyId)
                    ->first();

                if (!$company || !$company->is_active) {
                    throw ValidationException::withMessages([
                        'company' => [
                            'الشركة غير موجودة أو غير نشطة.',
                        ],
                    ]);
                }

                try {
                    $timezone = new \DateTimeZone(
                        $company->timezone_name
                    );
                } catch (Throwable $exception) {
                    throw ValidationException::withMessages([
                        'company' => [
                            'المنطقة الزمنية للشركة غير صحيحة.',
                        ],
                    ]);
                }

                $orderedAt = now($timezone);
                $orderDate = $orderedAt->toDateString();

                /*
                 * 6. التحقق من العميل إن تم اختياره.
                 */
                $customerId = $validated['customer_id'] ?? null;

                if ($customerId !== null) {
                    $customerExists = DB::table('erp.customers')
                        ->where('customer_id', $customerId)
                        ->where('company_id', $companyId)
                        ->where('is_active', true)
                        ->exists();

                    if (!$customerExists) {
                        throw ValidationException::withMessages([
                            'customer_id' => [
                                'العميل غير موجود أو غير نشط في هذه الشركة.',
                            ],
                        ]);
                    }
                }

                /*
                 * 7. جلب قائمة الأسعار الافتراضية السارية.
                 */
                $priceList = DB::table('erp.price_lists')
                    ->where('company_id', $companyId)
                    ->where('is_active', true)
                    ->where('is_default', true)
                    ->where(function ($query) use ($orderDate) {
                        $query->whereNull('valid_from')
                            ->orWhere('valid_from', '<=', $orderDate);
                    })
                    ->where(function ($query) use ($orderDate) {
                        $query->whereNull('valid_to')
                            ->orWhere('valid_to', '>=', $orderDate);
                    })
                    ->orderByRaw('valid_from DESC NULLS LAST')
                    ->orderByDesc('price_list_id')
                    ->sharedLock()
                    ->first();

                if (!$priceList) {
                    throw ValidationException::withMessages([
                        'price_list' => [
                            'لا توجد قائمة أسعار افتراضية نشطة وسارية للشركة.',
                        ],
                    ]);
                }

                $currencyCode = trim($priceList->currency_code);

                $currency = DB::table('erp.currencies')
                    ->where('currency_code', $currencyCode)
                    ->where('is_active', true)
                    ->first();

                if (!$currency) {
                    throw ValidationException::withMessages([
                        'currency' => [
                            'عملة قائمة الأسعار غير نشطة أو غير موجودة.',
                        ],
                    ]);
                }

                $baseCurrencyCode = trim(
                    $company->base_currency_code
                );

                $baseCurrency = DB::table('erp.currencies')
                    ->where('currency_code', $baseCurrencyCode)
                    ->where('is_active', true)
                    ->first();

                if (!$baseCurrency) {
                    throw ValidationException::withMessages([
                        'currency' => [
                            'العملة الأساسية للشركة غير نشطة أو غير موجودة.',
                        ],
                    ]);
                }

                $currencyDecimals = (int) $currency->decimal_places;
                $baseCurrencyDecimals = (int) $baseCurrency->decimal_places;

                /*
                 * 8. تحديد سعر الصرف.
                 */
                if ($currencyCode === $baseCurrencyCode) {
                    $exchangeRate = '1.00000000';
                } else {
                    $exchangeRate = DB::table('erp.exchange_rates')
                        ->where('company_id', $companyId)
                        ->where('from_currency', $currencyCode)
                        ->where('to_currency', $baseCurrencyCode)
                        ->where('rate_date', '<=', $orderDate)
                        ->orderByDesc('rate_date')
                        ->value('rate');

                    if (
                        !$exchangeRate ||
                        bccomp(
                            (string) $exchangeRate,
                            '0',
                            self::INTERNAL_SCALE
                        ) <= 0
                    ) {
                        throw ValidationException::withMessages([
                            'exchange_rate' => [
                                'لا يوجد سعر صرف صالح من عملة البيع إلى العملة الأساسية بتاريخ الطلب أو قبله.',
                            ],
                        ]);
                    }

                    $exchangeRate = (string) $exchangeRate;
                }

                /*
                 * 9. جلب الأصناف وأسعارها من قاعدة البيانات.
                 */
                $variantIds = collect($validated['items'])
                    ->pluck('variant_id')
                    ->unique()
                    ->values()
                    ->all();

                if (count($variantIds) !== count($validated['items'])) {
                    throw ValidationException::withMessages([
                        'items' => [
                            'لا يمكن تكرار الصنف نفسه في أكثر من سطر. اجمع الكمية في سطر واحد.',
                        ],
                    ]);
                }

                $variants = DB::table('erp.product_variants as pv')
                    ->join(
                        'erp.products as p',
                        'p.product_id',
                        '=',
                        'pv.product_id'
                    )
                    ->join(
                        'erp.product_prices as pp',
                        'pp.variant_id',
                        '=',
                        'pv.variant_id'
                    )
                    ->whereIn('pv.variant_id', $variantIds)
                    ->where('pp.price_list_id', $priceList->price_list_id)
                    ->where('pv.is_active', true)
                    ->where('p.is_active', true)
                    ->where('p.company_id', $companyId)
                    ->select([
                        'pv.variant_id',
                        'pv.variant_name',
                        'pv.product_id',
                        'p.product_name',
                        'pp.unit_price',
                    ])
                    ->sharedLock()
                    ->get()
                    ->keyBy('variant_id');

                if ($variants->count() !== count($variantIds)) {
                    throw ValidationException::withMessages([
                        'items' => [
                            'بعض الأصناف غير موجودة أو غير نشطة أو ليس لها سعر في قائمة الأسعار المعتمدة.',
                        ],
                    ]);
                }

                $items = [];
                $subtotal = '0.00000000';

                foreach ($validated['items'] as $item) {
                    $variant = $variants->get($item['variant_id']);

                    $quantity = (string) $item['quantity'];
                    $unitPrice = (string) $variant->unit_price;

                    if (
                        bccomp(
                            $unitPrice,
                            '0',
                            self::INTERNAL_SCALE
                        ) < 0
                    ) {
                        throw ValidationException::withMessages([
                            'items' => [
                                'سعر أحد الأصناف غير صالح.',
                            ],
                        ]);
                    }

                    $lineSubtotal = bcmul(
                        $quantity,
                        $unitPrice,
                        self::INTERNAL_SCALE
                    );

                    $lineSubtotal = $this->moneyRound(
                        $lineSubtotal,
                        $currencyDecimals
                    );

                    $subtotal = bcadd(
                        $subtotal,
                        $lineSubtotal,
                        self::INTERNAL_SCALE
                    );

                    $items[] = [
                        'variant_id' => (int) $variant->variant_id,
                        'product_name' => $variant->product_name,
                        'variant_name' => $variant->variant_name,
                        'quantity' => $quantity,
                        'unit_price' => $unitPrice,
                        'line_subtotal' => $lineSubtotal,
                        'remaining_amount' => $lineSubtotal,
                        'discount_amount' => '0',
                        'tax_amount' => '0',
                        'exclusive_tax_amount' => '0',
                        'notes' => $item['notes'] ?? null,
                    ];
                }

                $subtotal = $this->moneyRound(
                    $subtotal,
                    $currencyDecimals
                );

                /*
                 * 10. التحقق من الخصومات وحساب قيمتها.
                 */
                $discountIds = $validated['discount_ids'] ?? [];

                $discounts = collect();

                if (!empty($discountIds)) {
                    $discounts = Discount::query()
                        ->where('company_id', $companyId)
                        ->whereIn('discount_id', $discountIds)
                        ->where('is_active', true)
                        ->where(function ($query) use ($orderedAt) {
                            $query->whereNull('starts_at')
                                ->orWhere('starts_at', '<=', $orderedAt);
                        })
                        ->where(function ($query) use ($orderedAt) {
                            $query->whereNull('ends_at')
                                ->orWhere('ends_at', '>', $orderedAt);
                        })
                        ->orderBy('discount_id')
                        ->get()
                        ->keyBy('discount_id');
                }

                if ($discounts->count() !== count($discountIds)) {
                    throw ValidationException::withMessages([
                        'discount_ids' => [
                            'بعض الخصومات غير موجودة أو غير نشطة أو خارج فترة صلاحيتها.',
                        ],
                    ]);
                }

                $discountTotal = '0.00000000';
                $orderDiscountRows = [];

                foreach ($discountIds as $discountId) {
                    $discount = $discounts->get($discountId);

                    if (
                        $discount->currency_code !== null &&
                        trim($discount->currency_code) !== $currencyCode
                    ) {
                        throw ValidationException::withMessages([
                            'discount_ids' => [
                                "عملة الخصم {$discount->discount_name} لا تطابق عملة الطلب.",
                            ],
                        ]);
                    }

                    $remainingSubtotal = $this->sumItemField(
                        $items,
                        'remaining_amount'
                    );

                    $discountValue = (string) $discount->discount_value;

                    if ($discount->discount_type === 'PERCENT') {
                        $amount = bcdiv(
                            bcmul(
                                $remainingSubtotal,
                                $discountValue,
                                self::INTERNAL_SCALE
                            ),
                            '100',
                            self::INTERNAL_SCALE
                        );
                    } elseif ($discount->discount_type === 'FIXED') {
                        $amount = $discountValue;

                        if (
                            bccomp(
                                $amount,
                                $remainingSubtotal,
                                self::INTERNAL_SCALE
                            ) > 0
                        ) {
                            $amount = $remainingSubtotal;
                        }
                    } else {
                        throw ValidationException::withMessages([
                            'discount_ids' => [
                                'نوع الخصم غير مدعوم.',
                            ],
                        ]);
                    }

                    $amount = $this->moneyRound(
                        $amount,
                        $currencyDecimals
                    );

                    if (
                        bccomp(
                            $amount,
                            $remainingSubtotal,
                            self::INTERNAL_SCALE
                        ) > 0
                    ) {
                        $amount = $remainingSubtotal;
                    }

                    /*
                     * توزيع الخصم على الأصناف حسب قيمتها المتبقية.
                     */
                    $allocations = $this->allocateAmount(
                        $amount,
                        array_column($items, 'remaining_amount'),
                        $currencyDecimals
                    );

                    foreach ($items as $index => &$item) {
                        $allocatedDiscount = $allocations[$index];

                        $item['discount_amount'] = bcadd(
                            $item['discount_amount'],
                            $allocatedDiscount,
                            self::INTERNAL_SCALE
                        );

                        $item['remaining_amount'] = bcsub(
                            $item['remaining_amount'],
                            $allocatedDiscount,
                            self::INTERNAL_SCALE
                        );
                    }
                    unset($item);

                    $discountTotal = bcadd(
                        $discountTotal,
                        $amount,
                        self::INTERNAL_SCALE
                    );

                    $orderDiscountRows[] = [
                        'discount_id' => (int) $discount->discount_id,
                        'amount_tx' => $amount,
                    ];
                }

                $discountTotal = $this->moneyRound(
                    $discountTotal,
                    $currencyDecimals
                );

                $remainingSubtotal = $this->moneyRound(
                    $this->sumItemField($items, 'remaining_amount'),
                    $currencyDecimals
                );

                /*
                 * 11. التحقق من الضرائب المختارة.
                 */
                $taxIds = $validated['tax_rate_ids'] ?? [];

                $taxRates = collect();

                if (!empty($taxIds)) {
                    $taxRates = TaxRate::query()
                        ->where('company_id', $companyId)
                        ->whereIn('tax_rate_id', $taxIds)
                        ->where('is_active', true)
                        ->whereDate('valid_from', '<=', $orderDate)
                        ->where(function ($query) use ($orderDate) {
                            $query->whereNull('valid_to')
                                ->orWhereDate('valid_to', '>=', $orderDate);
                        })
                        ->orderBy('tax_rate_id')
                        ->get()
                        ->keyBy('tax_rate_id');
                }

                if ($taxRates->count() !== count($taxIds)) {
                    throw ValidationException::withMessages([
                        'tax_rate_ids' => [
                            'بعض الضرائب غير موجودة أو غير نشطة أو خارج فترة صلاحيتها.',
                        ],
                    ]);
                }

                /*
                 * 12. حساب أساس الضريبة الشاملة.
                 */
                $inclusiveRateTotal = '0.00000000';

                foreach ($taxRates as $taxRate) {
                    if ($taxRate->inclusive) {
                        $inclusiveRateTotal = bcadd(
                            $inclusiveRateTotal,
                            (string) $taxRate->rate_percent,
                            self::INTERNAL_SCALE
                        );
                    }
                }

                $taxableAmount = $remainingSubtotal;

                if (
                    bccomp(
                        $inclusiveRateTotal,
                        '0',
                        self::INTERNAL_SCALE
                    ) > 0
                ) {
                    $divisor = bcadd(
                        '1',
                        bcdiv(
                            $inclusiveRateTotal,
                            '100',
                            self::INTERNAL_SCALE
                        ),
                        self::INTERNAL_SCALE
                    );

                    $taxableAmount = bcdiv(
                        $remainingSubtotal,
                        $divisor,
                        self::INTERNAL_SCALE
                    );
                }

                $taxableAmount = $this->moneyRound(
                    $taxableAmount,
                    $currencyDecimals
                );

                /*
                 * 13. حساب كل ضريبة وتوزيعها على الأصناف.
                 */
                $taxRows = [];
                $inclusiveTaxTotal = '0.00000000';
                $exclusiveTaxTotal = '0.00000000';

                foreach ($taxRates as $taxRate) {
                    $taxAmount = bcdiv(
                        bcmul(
                            $taxableAmount,
                            (string) $taxRate->rate_percent,
                            self::INTERNAL_SCALE
                        ),
                        '100',
                        self::INTERNAL_SCALE
                    );

                    $taxAmount = $this->moneyRound(
                        $taxAmount,
                        $currencyDecimals
                    );

                    /*
                     * توزيع الضريبة حسب صافي قيمة كل صنف بعد الخصم.
                     */
                    $allocations = $this->allocateAmount(
                        $taxAmount,
                        array_column($items, 'remaining_amount'),
                        $currencyDecimals
                    );

                    foreach ($items as $index => &$item) {
                        $allocatedTax = $allocations[$index];

                        $item['tax_amount'] = bcadd(
                            $item['tax_amount'],
                            $allocatedTax,
                            self::INTERNAL_SCALE
                        );

                        if (!$taxRate->inclusive) {
                            $item['exclusive_tax_amount'] = bcadd(
                                $item['exclusive_tax_amount'],
                                $allocatedTax,
                                self::INTERNAL_SCALE
                            );
                        }
                    }
                    unset($item);

                    if ($taxRate->inclusive) {
                        $inclusiveTaxTotal = bcadd(
                            $inclusiveTaxTotal,
                            $taxAmount,
                            self::INTERNAL_SCALE
                        );
                    } else {
                        $exclusiveTaxTotal = bcadd(
                            $exclusiveTaxTotal,
                            $taxAmount,
                            self::INTERNAL_SCALE
                        );
                    }

                    $taxRows[] = [
                        'tax_rate_id' => (int) $taxRate->tax_rate_id,
                        'taxable_amount_tx' => $taxableAmount,
                        'tax_amount_tx' => $taxAmount,
                    ];
                }

                $inclusiveTaxTotal = $this->moneyRound(
                    $inclusiveTaxTotal,
                    $currencyDecimals
                );

                $exclusiveTaxTotal = $this->moneyRound(
                    $exclusiveTaxTotal,
                    $currencyDecimals
                );

                $taxTotal = $this->moneyRound(
                    bcadd(
                        $inclusiveTaxTotal,
                        $exclusiveTaxTotal,
                        self::INTERNAL_SCALE
                    ),
                    $currencyDecimals
                );

                /*
                 * 14. حساب إجمالي الطلب.
                 *
                 * الضريبة الشاملة موجودة داخل المبلغ المتبقي.
                 * الضريبة غير الشاملة تضاف إلى المبلغ.
                 */
                $total = $this->moneyRound(
                    bcadd(
                        $remainingSubtotal,
                        $exclusiveTaxTotal,
                        self::INTERNAL_SCALE
                    ),
                    $currencyDecimals
                );

                $baseTotal = $this->moneyRound(
                    bcmul(
                        $total,
                        $exchangeRate,
                        self::INTERNAL_SCALE
                    ),
                    $baseCurrencyDecimals
                );

                /*
                 * 15. التحقق من تطابق إجمالي تفاصيل الأصناف.
                 */
                $itemsTotal = '0.00000000';

                foreach ($items as $item) {
                    $lineTotal = bcadd(
                        $item['remaining_amount'],
                        $item['exclusive_tax_amount'],
                        self::INTERNAL_SCALE
                    );

                    $itemsTotal = bcadd(
                        $itemsTotal,
                        $lineTotal,
                        self::INTERNAL_SCALE
                    );
                }

                $itemsTotal = $this->moneyRound(
                    $itemsTotal,
                    $currencyDecimals
                );

                if (
                    bccomp(
                        $itemsTotal,
                        $total,
                        $currencyDecimals
                    ) !== 0
                ) {
                    throw new \RuntimeException(
                        'إجمالي تفاصيل الأصناف لا يطابق إجمالي الطلب.'
                    );
                }

                /*
                 * 16. توليد رقم الطلب.
                 */
                $orderNo = $documentNumberService->generate(
                    $companyId,
                    self::DOCUMENT_TYPE,
                    self::DOCUMENT_PREFIX
                );

                /*
                 * 17. إنشاء الطلب.
                 */
                $order = Order::query()->create([
                    'company_id' => $companyId,
                    'branch_id' => $branchId,
                    'order_no' => $orderNo,
                    'customer_id' => $customerId,
                    'cashier_employee_id' => $employee->employee_id,
                    'shift_id' => $shiftId,
                    'table_id' => $tableId,
                    'pos_session_id' => $session->session_id,
                    'order_type' => $validated['order_type'],
                    'status' => 'DRAFT',
                    'currency_code' => $currencyCode,
                    'exchange_rate_to_base' => $exchangeRate,
                    'subtotal_tx' => $subtotal,
                    'discount_tx' => $discountTotal,
                    'tax_tx' => $taxTotal,
                    'delivery_fee_tx' => '0',
                    'total_tx' => $total,
                    'total_base' => $baseTotal,
                    'notes' => $validated['notes'] ?? null,
                    'ordered_at' => $orderedAt,
                ]);

                /*
                 * 18. حفظ أصناف الطلب بعد توزيع الخصم والضريبة.
                 */
                foreach ($items as $item) {
                    $lineTotal = bcadd(
                        $item['remaining_amount'],
                        $item['exclusive_tax_amount'],
                        self::INTERNAL_SCALE
                    );

                    OrderItem::query()->create([
                        'order_id' => $order->order_id,
                        'variant_id' => $item['variant_id'],
                        'product_name_snapshot' => $item['product_name'],
                        'variant_name_snapshot' => $item['variant_name'],
                        'quantity' => $item['quantity'],
                        'unit_price_tx' => $item['unit_price'],
                        'discount_tx' => $this->moneyRound(
                            $item['discount_amount'],
                            $currencyDecimals
                        ),
                        'tax_tx' => $this->moneyRound(
                            $item['tax_amount'],
                            $currencyDecimals
                        ),
                        'line_total_tx' => $this->moneyRound(
                            $lineTotal,
                            $currencyDecimals
                        ),
                        'unit_price_base' => $this->moneyRound(
                            bcmul(
                                $item['unit_price'],
                                $exchangeRate,
                                self::INTERNAL_SCALE
                            ),
                            $baseCurrencyDecimals
                        ),
                        'notes' => $item['notes'],
                    ]);
                }

                /*
                 * 19. حفظ الخصومات.
                 */
                foreach ($orderDiscountRows as $discountRow) {
                    OrderDiscount::query()->create([
                        'order_id' => $order->order_id,
                        'discount_id' => $discountRow['discount_id'],
                        'coupon_id' => null,
                        'amount_tx' => $discountRow['amount_tx'],
                    ]);
                }

                /*
                 * 20. حفظ الضرائب.
                 */
                foreach ($taxRows as $taxRow) {
                    OrderTax::query()->create([
                        'order_id' => $order->order_id,
                        'tax_rate_id' => $taxRow['tax_rate_id'],
                        'taxable_amount_tx' => $taxRow['taxable_amount_tx'],
                        'tax_amount_tx' => $taxRow['tax_amount_tx'],
                    ]);
                }

                return $order->load([
                    'branch',
                    'customer',
                    'cashier',
                    'posSession.terminal',
                    'items.variant.product',
                    'discounts.discount',
                    'taxes.taxRate',
                ]);
            }, 3);

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء طلب البيع بنجاح.',
                'data' => $order,
            ], 201);

        } catch (ValidationException $exception) {
            throw $exception;

        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'success' => false,
                'message' => 'تعذر إنشاء طلب البيع. تحقق من البيانات وحاول مرة أخرى.',
            ], 500);
        }
    }

    /**
     * عرض تفاصيل طلب بيع محدد.
     */
    public function show(
        Request $request,
        int $orderId
    ): JsonResponse {
        $user = $request->user();

        $accessibleBranches = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->select('branch_id');

        $order = Order::query()
            ->where('order_id', $orderId)
            ->where('company_id', $user->company_id)
            ->whereIn('branch_id', $accessibleBranches)
            ->with([
                'branch',
                'customer',
                'cashier',
                'shift',
                'posSession.terminal',
                'items.variant.product',
                'payments',
                'discounts.discount',
                'taxes.taxRate',
            ])
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'طلب البيع غير موجود أو ليس لديك صلاحية الوصول إليه.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }

    /**
     * جمع حقل رقمي من تفاصيل الأصناف.
     */
    private function sumItemField(
        array $items,
        string $field
    ): string {
        $total = '0.00000000';

        foreach ($items as $item) {
            $total = bcadd(
                $total,
                (string) $item[$field],
                self::INTERNAL_SCALE
            );
        }

        return $total;
    }

    /**
     * توزيع مبلغ على مجموعة أصناف حسب أوزانها.
     *
     * تتم معالجة فرق التقريب في آخر صنف له وزن موجب.
     */
    private function allocateAmount(
        string $amount,
        array $weights,
        int $decimalPlaces
    ): array {
        $allocations = array_fill(
            0,
            count($weights),
            '0'
        );

        if (
            empty($weights) ||
            bccomp(
                $amount,
                '0',
                self::INTERNAL_SCALE
            ) <= 0
        ) {
            return $allocations;
        }

        $totalWeight = '0.00000000';
        $lastPositiveIndex = null;

        foreach ($weights as $index => $weight) {
            $weight = (string) $weight;

            if (
                bccomp(
                    $weight,
                    '0',
                    self::INTERNAL_SCALE
                ) > 0
            ) {
                $totalWeight = bcadd(
                    $totalWeight,
                    $weight,
                    self::INTERNAL_SCALE
                );

                $lastPositiveIndex = $index;
            }
        }

        if (
            $lastPositiveIndex === null ||
            bccomp(
                $totalWeight,
                '0',
                self::INTERNAL_SCALE
            ) <= 0
        ) {
            return $allocations;
        }

        $allocatedTotal = '0.00000000';

        foreach ($weights as $index => $weight) {
            $weight = (string) $weight;

            if (
                bccomp(
                    $weight,
                    '0',
                    self::INTERNAL_SCALE
                ) <= 0
            ) {
                continue;
            }

            if ($index === $lastPositiveIndex) {
                $allocations[$index] = bcsub(
                    $amount,
                    $allocatedTotal,
                    self::INTERNAL_SCALE
                );

                continue;
            }

            $share = bcdiv(
                bcmul(
                    $amount,
                    $weight,
                    self::INTERNAL_SCALE
                ),
                $totalWeight,
                self::INTERNAL_SCALE
            );

            $share = $this->moneyRound(
                $share,
                $decimalPlaces
            );

            $remaining = bcsub(
                $amount,
                $allocatedTotal,
                self::INTERNAL_SCALE
            );

            if (
                bccomp(
                    $share,
                    $remaining,
                    self::INTERNAL_SCALE
                ) > 0
            ) {
                $share = $remaining;
            }

            $allocations[$index] = $share;

            $allocatedTotal = bcadd(
                $allocatedTotal,
                $share,
                self::INTERNAL_SCALE
            );
        }

        return $allocations;
    }

    /**
     * تقريب المبلغ وفق عدد المنازل العشرية للعملة.
     * تستخدم هذه الدالة للمبالغ غير السالبة.
     */
    private function moneyRound(
        string $amount,
        int $decimalPlaces
    ): string {
        $decimalPlaces = max(0, min(4, $decimalPlaces));

        $roundingUnit = '0.' .
            str_repeat('0', $decimalPlaces) .
            '5';

        return bcadd(
            $amount,
            $roundingUnit,
            $decimalPlaces
        );
    }
}
