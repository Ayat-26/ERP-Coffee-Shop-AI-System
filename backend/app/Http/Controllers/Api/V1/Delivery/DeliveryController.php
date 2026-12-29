<?php

namespace App\Http\Controllers\Api\V1\Delivery;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\DeliveryPersonnel;
use App\Models\DeliveryStatusHistory;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DeliveryController extends Controller
{
    private const STATUSES = [
        'PENDING',
        'ASSIGNED',
        'PICKED_UP',
        'ON_THE_WAY',
        'DELIVERED',
        'FAILED',
        'CANCELLED',
    ];

    private const AVAILABLE_ORDER_STATUSES = [
        'CONFIRMED',
        'PREPARING',
        'READY',
    ];

    /**
     * عرض التوصيلات والإحصائيات.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        if (!$companyId) {
            abort(403, 'المستخدم غير مرتبط بشركة.');
        }

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],
            'branch_id' => ['nullable', 'integer', 'min:1'],
            'delivery_person_id' => ['nullable', 'integer', 'min:1'],
            'status' => ['nullable', 'in:' . implode(',', self::STATUSES)],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $accessibleBranchIds = $this->accessibleBranchIds($user);

        $baseQuery = Delivery::query()
            ->whereHas('order', function ($query) use (
                $companyId,
                $accessibleBranchIds
            ) {
                $query->where('company_id', $companyId)
                    ->whereIn('branch_id', $accessibleBranchIds);
            });

        $stats = [
            'total' => (clone $baseQuery)->count(),

            'pending' => (clone $baseQuery)
                ->where('status', 'PENDING')->count(),

            'assigned' => (clone $baseQuery)
                ->where('status', 'ASSIGNED')->count(),

            'picked_up' => (clone $baseQuery)
                ->where('status', 'PICKED_UP')->count(),

            'on_the_way' => (clone $baseQuery)
                ->where('status', 'ON_THE_WAY')->count(),

            'delivered' => (clone $baseQuery)
                ->where('status', 'DELIVERED')->count(),

            'failed' => (clone $baseQuery)
                ->where('status', 'FAILED')->count(),

            'cancelled' => (clone $baseQuery)
                ->where('status', 'CANCELLED')->count(),
        ];

        $query = (clone $baseQuery)->with([
            'order.customer',
            'order.branch',
            'address',
            'deliveryPersonnel',
        ]);

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->whereHas('order', function ($orderQuery) use ($search) {
                    $orderQuery->where('order_no', 'ilike', "%{$search}%")
                        ->orWhereHas('customer', function ($customerQuery) use ($search) {
                            $customerQuery
                                ->where('full_name', 'ilike', "%{$search}%")
                                ->orWhere('phone', 'ilike', "%{$search}%");
                        });
                })->orWhereHas('deliveryPersonnel', function ($personQuery) use ($search) {
                    $personQuery
                        ->where('full_name', 'ilike', "%{$search}%")
                        ->orWhere('phone', 'ilike', "%{$search}%");
                });
            });
        }

        if (!empty($validated['branch_id'])) {
            $query->whereHas('order', function ($orderQuery) use ($validated) {
                $orderQuery->where('branch_id', $validated['branch_id']);
            });
        }

        if (!empty($validated['delivery_person_id'])) {
            $query->where(
                'delivery_person_id',
                $validated['delivery_person_id']
            );
        }

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }
if (!empty($validated['date_from'])) {
    $query->whereHas('order', function ($orderQuery) use ($validated) {
        $orderQuery->whereDate('ordered_at', '>=', $validated['date_from']);
    });
}

if (!empty($validated['date_to'])) {
    $query->whereHas('order', function ($orderQuery) use ($validated) {
        $orderQuery->whereDate('ordered_at', '<=', $validated['date_to']);
    });
}
        $deliveries = $query
            ->orderByDesc('delivery_id')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب التوصيلات بنجاح.',
            'data' => [
                'items' => $deliveries->items(),

                'pagination' => [
                    'current_page' => $deliveries->currentPage(),
                    'last_page' => $deliveries->lastPage(),
                    'per_page' => $deliveries->perPage(),
                    'total' => $deliveries->total(),
                ],

                'stats' => $stats,
            ],
        ]);
    }

    /**
     * عرض طلبات التوصيل التي لم يُنشأ لها سجل توصيل.
     */
    public function availableOrders(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],
            'branch_id' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $accessibleBranchIds = $this->accessibleBranchIds($user);

        $query = Order::query()
            ->where('company_id', $companyId)
            ->whereIn('branch_id', $accessibleBranchIds)
            ->where('order_type', 'DELIVERY')
            ->whereIn('status', self::AVAILABLE_ORDER_STATUSES)
            ->whereNotNull('customer_id')
            ->whereDoesntHave('delivery')
            ->with([
                'customer',
                'branch',
            ]);

        if (!empty($validated['branch_id'])) {
            $query->where('branch_id', $validated['branch_id']);
        }

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->where('order_no', 'ilike', "%{$search}%")
                    ->orWhereHas('customer', function ($customerQuery) use ($search) {
                        $customerQuery
                            ->where('full_name', 'ilike', "%{$search}%")
                            ->orWhere('phone', 'ilike', "%{$search}%");
                    });
            });
        }

        $orders = $query
            ->orderByDesc('ordered_at')
            ->paginate($validated['per_page'] ?? 20);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب طلبات التوصيل المتاحة.',
            'data' => [
                'items' => $orders->items(),
                'pagination' => [
                    'current_page' => $orders->currentPage(),
                    'last_page' => $orders->lastPage(),
                    'per_page' => $orders->perPage(),
                    'total' => $orders->total(),
                ],
            ],
        ]);
    }

    /**
     * عرض مندوبي التوصيل النشطين في الشركة.
     */
    public function personnel(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],
        ]);

        $query = DeliveryPersonnel::query()
            ->where('company_id', $user->company_id)
            ->where('is_active', true);

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'ilike', "%{$search}%")
                    ->orWhere('phone', 'ilike', "%{$search}%")
                    ->orWhere('vehicle_plate', 'ilike', "%{$search}%");
            });
        }

        $personnel = $query
            ->orderBy('full_name')
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب مندوبي التوصيل بنجاح.',
            'data' => $personnel,
        ]);
    }

    /**
     * عرض عناوين العميل.
     */
    public function addresses(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'customer_id' => ['required', 'integer', 'min:1'],
        ]);

        $customer = Customer::query()
            ->where('customer_id', $validated['customer_id'])
            ->where('company_id', $user->company_id)
            ->where('is_active', true)
            ->first();

        if (!$customer) {
            throw ValidationException::withMessages([
                'customer_id' => 'العميل غير موجود أو غير نشط ضمن شركتك.',
            ]);
        }

        $addresses = CustomerAddress::query()
            ->where('customer_id', $customer->customer_id)
            ->orderByDesc('is_default')
            ->orderBy('address_id')
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب عناوين العميل بنجاح.',
            'data' => $addresses,
        ]);
    }

    /**
     * إنشاء عملية توصيل لطلب DELIVERY.
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        $validated = $request->validate([
            'order_id' => ['required', 'integer', 'min:1'],
            'address_id' => ['required', 'integer', 'min:1'],
            'delivery_person_id' => ['nullable', 'integer', 'min:1'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $delivery = DB::transaction(function () use (
            $validated,
            $user,
            $companyId
        ) {
            $order = Order::query()
                ->where('order_id', $validated['order_id'])
                ->where('company_id', $companyId)
                ->lockForUpdate()
                ->first();

            if (!$order) {
                throw ValidationException::withMessages([
                    'order_id' => 'الطلب غير موجود ضمن شركتك.',
                ]);
            }

            $this->validateWritableBranch(
                (int) $order->branch_id,
                $user,
                $companyId
            );

            if ($order->order_type !== 'DELIVERY') {
                throw ValidationException::withMessages([
                    'order_id' => 'نوع الطلب ليس طلب توصيل.',
                ]);
            }

            if (!in_array($order->status, self::AVAILABLE_ORDER_STATUSES, true)) {
                throw ValidationException::withMessages([
                    'order_id' => 'حالة الطلب لا تسمح بإنشاء عملية توصيل.',
                ]);
            }

            if (!$order->customer_id) {
                throw ValidationException::withMessages([
                    'order_id' => 'يجب ربط الطلب بعميل قبل إنشاء التوصيل.',
                ]);
            }

            if ($order->delivery()->exists()) {
                throw ValidationException::withMessages([
                    'order_id' => 'تم إنشاء عملية توصيل لهذا الطلب مسبقًا.',
                ]);
            }

            $address = CustomerAddress::query()
                ->where('address_id', $validated['address_id'])
                ->where('customer_id', $order->customer_id)
                ->first();

            if (!$address) {
                throw ValidationException::withMessages([
                    'address_id' => 'العنوان لا يتبع عميل الطلب.',
                ]);
            }

            $deliveryPersonId = $validated['delivery_person_id'] ?? null;

            if ($deliveryPersonId !== null) {
                $this->validateDeliveryPerson(
                    (int) $deliveryPersonId,
                    $companyId
                );
            }

            $status = $deliveryPersonId !== null
                ? 'ASSIGNED'
                : 'PENDING';

            $delivery = Delivery::query()->create([
                'order_id' => $order->order_id,
                'address_id' => $address->address_id,
                'delivery_person_id' => $deliveryPersonId,
                'status' => $status,
                'delivery_fee_tx' => $order->delivery_fee_tx,
                'assigned_at' => $deliveryPersonId !== null ? now() : null,
                'notes' => $validated['notes'] ?? null,
            ]);

            DeliveryStatusHistory::query()->create([
                'delivery_id' => $delivery->delivery_id,
                'status' => $status,
                'notes' => 'إنشاء عملية التوصيل.',
                'created_by' => $user->user_id,
            ]);

            return $delivery;
        });

        $delivery->load([
            'order.customer',
            'order.branch',
            'address',
            'deliveryPersonnel',
            'statusHistory',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء عملية التوصيل بنجاح.',
            'data' => $delivery,
        ], 201);
    }

    /**
     * عرض تفاصيل عملية توصيل.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $delivery = $this->findAccessibleDelivery(
            $request,
            $id
        );

        $delivery->load([
            'order.customer',
            'order.branch',
            'address',
            'deliveryPersonnel',
            'statusHistory.creator',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب تفاصيل التوصيل بنجاح.',
            'data' => $delivery,
        ]);
    }

    /**
     * تعديل بيانات التوصيل وتحديث حالته.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        $validated = $request->validate([
            'address_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'delivery_person_id' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'status' => ['sometimes', 'required', 'in:' . implode(',', self::STATUSES)],
            'notes' => ['sometimes', 'nullable', 'string', 'max:2000'],
        ]);

        $delivery = DB::transaction(function () use (
            $request,
            $id,
            $validated,
            $user,
            $companyId
        ) {
            $delivery = $this->findAccessibleDelivery(
                $request,
                $id,
                true
            );

            $delivery = Delivery::query()
                ->where('delivery_id', $delivery->delivery_id)
                ->lockForUpdate()
                ->firstOrFail();

            $order = $delivery->order;

            if (array_key_exists('address_id', $validated)) {
                $address = CustomerAddress::query()
                    ->where('address_id', $validated['address_id'])
                    ->where('customer_id', $order->customer_id)
                    ->first();

                if (!$address) {
                    throw ValidationException::withMessages([
                        'address_id' => 'العنوان لا يتبع عميل الطلب.',
                    ]);
                }

                $delivery->address_id = $address->address_id;
            }

            if (array_key_exists('delivery_person_id', $validated)) {
                $personId = $validated['delivery_person_id'];

                if ($personId !== null) {
                    $this->validateDeliveryPerson(
                        (int) $personId,
                        $companyId
                    );
                }

                $delivery->delivery_person_id = $personId;
            }

            $oldStatus = $delivery->status;
            $newStatus = $validated['status'] ?? $oldStatus;

            // عند تعيين مندوب لأول مرة، تتحول الحالة تلقائيًا إلى ASSIGNED.
            if (
                array_key_exists('delivery_person_id', $validated)
                && $validated['delivery_person_id'] !== null
                && $oldStatus === 'PENDING'
                && !array_key_exists('status', $validated)
            ) {
                $newStatus = 'ASSIGNED';
            }

            if (
                array_key_exists('delivery_person_id', $validated)
                && $validated['delivery_person_id'] === null
                && $oldStatus === 'ASSIGNED'
                && !array_key_exists('status', $validated)
            ) {
                throw ValidationException::withMessages([
                    'status' => 'يجب تغيير حالة التوصيل قبل إلغاء تعيين المندوب.',
                ]);
            }

            if ($newStatus !== $oldStatus) {
                $this->validateStatusTransition(
                    $oldStatus,
                    $newStatus
                );
            }

            $effectivePersonId = $delivery->delivery_person_id;

            if ($newStatus === 'ASSIGNED' && !$effectivePersonId) {
                throw ValidationException::withMessages([
                    'delivery_person_id' => 'يجب تعيين مندوب قبل تحويل الحالة إلى ASSIGNED.',
                ]);
            }

            if ($newStatus === 'PENDING' && $effectivePersonId) {
                $delivery->delivery_person_id = null;
            }

            if (
                $newStatus === 'ASSIGNED'
                && $oldStatus !== 'ASSIGNED'
            ) {
                $delivery->assigned_at = now();
            }

            if ($newStatus === 'DELIVERED') {
                $delivery->delivered_at = now();
            }

            $delivery->status = $newStatus;

            if (array_key_exists('notes', $validated)) {
                $delivery->notes = $validated['notes'];
            }

            $delivery->save();

            if ($newStatus !== $oldStatus) {
                DeliveryStatusHistory::query()->create([
                    'delivery_id' => $delivery->delivery_id,
                    'status' => $newStatus,
                    'notes' => $validated['notes'] ?? null,
                    'created_by' => $user->user_id,
                ]);
            }

            return $delivery;
        });

        $delivery->load([
            'order.customer',
            'order.branch',
            'address',
            'deliveryPersonnel',
            'statusHistory',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم تحديث عملية التوصيل بنجاح.',
            'data' => $delivery,
        ]);
    }

    /**
     * التحقق من انتقال حالة التوصيل.
     */
    private function validateStatusTransition(
        string $oldStatus,
        string $newStatus
    ): void {
        $transitions = [
            'PENDING' => [
                'ASSIGNED',
                'CANCELLED',
                'FAILED',
            ],

            'ASSIGNED' => [
                'PENDING',
                'PICKED_UP',
                'CANCELLED',
                'FAILED',
            ],

            'PICKED_UP' => [
                'ON_THE_WAY',
                'DELIVERED',
                'FAILED',
            ],

            'ON_THE_WAY' => [
                'DELIVERED',
                'FAILED',
            ],

            'FAILED' => [
                'ASSIGNED',
                'CANCELLED',
            ],

            'DELIVERED' => [],
            'CANCELLED' => [],
        ];

        if (!in_array($newStatus, $transitions[$oldStatus] ?? [], true)) {
            throw ValidationException::withMessages([
                'status' => "لا يمكن تغيير حالة التوصيل من {$oldStatus} إلى {$newStatus}.",
            ]);
        }
    }

    /**
     * جلب معرفات الفروع التي يستطيع المستخدم الوصول إليها.
     */
    private function accessibleBranchIds($user)
    {
        return DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->select('branch_id');
    }

    /**
     * التحقق من صلاحية التنفيذ في الفرع.
     */
    private function validateWritableBranch(
        int $branchId,
        $user,
        int $companyId
    ): Branch {
        $branch = Branch::query()
            ->where('branch_id', $branchId)
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->first();

        if (!$branch) {
            throw ValidationException::withMessages([
                'branch_id' => 'الفرع غير موجود أو غير نشط ضمن شركتك.',
            ]);
        }

        $hasAccess = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where('branch_id', $branchId)
            ->where('can_transact', true)
            ->exists();

        if (!$hasAccess) {
            abort(403, 'لا تملك صلاحية تنفيذ العمليات في هذا الفرع.');
        }

        return $branch;
    }

    /**
     * التحقق من مندوب التوصيل.
     */
    private function validateDeliveryPerson(
        int $deliveryPersonId,
        int $companyId
    ): DeliveryPersonnel {
        $person = DeliveryPersonnel::query()
            ->where('delivery_person_id', $deliveryPersonId)
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->first();

        if (!$person) {
            throw ValidationException::withMessages([
                'delivery_person_id' => 'مندوب التوصيل غير موجود أو غير نشط ضمن شركتك.',
            ]);
        }

        return $person;
    }

    /**
     * جلب عملية توصيل ضمن الفروع المسموح بها.
     */
    private function findAccessibleDelivery(
        Request $request,
        int $id,
        bool $canTransact = false
    ): Delivery {
        $user = $request->user();

        $query = Delivery::query()
            ->where('delivery_id', $id)
            ->whereHas('order', function ($orderQuery) use ($user) {
                $orderQuery->where('company_id', $user->company_id);
            });

        $query->whereIn('order_id', function ($subQuery) use (
            $user,
            $canTransact
        ) {
            $subQuery->select('order_id')
                ->from('erp.orders')
                ->whereIn('branch_id', function ($branchQuery) use (
                    $user,
                    $canTransact
                ) {
                    $branchQuery->select('branch_id')
                        ->from('erp.user_branch_access')
                        ->where('user_id', $user->user_id);

                    if ($canTransact) {
                        $branchQuery->where('can_transact', true);
                    } else {
                        $branchQuery->where(function ($accessQuery) {
                            $accessQuery->where('can_view', true)
                                ->orWhere('can_transact', true);
                        });
                    }
                });
        });

        return $query->firstOrFail();
    }
}
