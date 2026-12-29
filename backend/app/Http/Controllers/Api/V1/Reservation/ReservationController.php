<?php

namespace App\Http\Controllers\Api\V1\Reservation;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\CafeTable;
use App\Models\Customer;
use App\Models\Reservation;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    private const STATUSES = [
        'PENDING',
        'CONFIRMED',
        'SEATED',
        'COMPLETED',
        'CANCELLED',
        'NO_SHOW',
    ];

    /**
     * عرض الحجوزات والإحصائيات.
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
            'table_id' => ['nullable', 'integer', 'min:1'],
            'customer_id' => ['nullable', 'integer', 'min:1'],
            'status' => ['nullable', 'in:' . implode(',', self::STATUSES)],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $accessibleBranchIds = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->pluck('branch_id');

        $baseQuery = Reservation::query()
            ->whereIn('branch_id', $accessibleBranchIds)
            ->whereHas('branch', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            });

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'pending' => (clone $baseQuery)->where('status', 'PENDING')->count(),
            'confirmed' => (clone $baseQuery)->where('status', 'CONFIRMED')->count(),
            'seated' => (clone $baseQuery)->where('status', 'SEATED')->count(),
            'completed' => (clone $baseQuery)->where('status', 'COMPLETED')->count(),
            'cancelled' => (clone $baseQuery)->where('status', 'CANCELLED')->count(),
            'no_show' => (clone $baseQuery)->where('status', 'NO_SHOW')->count(),
        ];

        $query = (clone $baseQuery)
            ->with([
                'branch:branch_id,branch_name,branch_code',
                'table:table_id,branch_id,table_code,capacity',
                'customer:customer_id,full_name,phone,email',
            ]);

       
        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($searchQuery) use ($search) {
                $searchQuery
                    ->whereHas('customer', function ($customerQuery) use ($search) {
                        $customerQuery->where('full_name', 'ilike', "%{$search}%")
                            ->orWhere('phone', 'ilike', "%{$search}%");
                    })
                    ->orWhereHas('table', function ($tableQuery) use ($search) {
                        $tableQuery->where('table_code', 'ilike', "%{$search}%");
                    });
            });
        }


        if (!empty($validated['branch_id'])) {
            $query->where('branch_id', $validated['branch_id']);
        }

        if (!empty($validated['table_id'])) {
            $query->where('table_id', $validated['table_id']);
        }

        if (!empty($validated['customer_id'])) {
            $query->where('customer_id', $validated['customer_id']);
        }

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        if (!empty($validated['date_from'])) {
            $query->where('start_at', '>=', $validated['date_from']);
        }

        if (!empty($validated['date_to'])) {
            $query->where('start_at', '<', date('Y-m-d', strtotime($validated['date_to'] . ' +1 day')));
        }

        $reservations = $query
            ->orderByDesc('start_at')
            ->orderByDesc('reservation_id')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب الحجوزات بنجاح.',
            'data' => [
                'items' => $reservations->items(),
                'pagination' => [
                    'current_page' => $reservations->currentPage(),
                    'last_page' => $reservations->lastPage(),
                    'per_page' => $reservations->perPage(),
                    'total' => $reservations->total(),
                ],
                'stats' => $stats,
            ],
        ]);
    }

    /**
 * جلب العملاء النشطين لاستخدامهم في الحجوزات.
 */
public function customers(Request $request): JsonResponse
{
    $user = $request->user();
    $companyId = (int) $user->company_id;

    $validated = $request->validate([
        'search' => ['nullable', 'string', 'max:150'],
        'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
    ]);

    $query = Customer::query()
        ->where('company_id', $companyId)
        ->where('is_active', true)
        ->select([
            'customer_id',
            'customer_no',
            'full_name',
            'phone',
        ]);

    if (!empty($validated['search'])) {
        $search = trim($validated['search']);

        $query->where(function ($q) use ($search) {
            $q->where('full_name', 'ilike', "%{$search}%")
                ->orWhere('phone', 'ilike', "%{$search}%")
                ->orWhere('customer_no', 'ilike', "%{$search}%");
        });
    }

    $customers = $query
        ->orderBy('full_name')
        ->paginate($validated['per_page'] ?? 50);

    return response()->json([
        'status' => 'success',
        'message' => 'تم جلب العملاء بنجاح.',
        'data' => [
            'items' => $customers->items(),
            'pagination' => [
                'current_page' => $customers->currentPage(),
                'last_page' => $customers->lastPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
            ],
        ],
    ]);
}

    /**
     * إنشاء حجز.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['required', 'integer', 'min:1'],
            'table_id' => ['required', 'integer', 'min:1'],
            'customer_id' => ['required', 'integer', 'min:1'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'guests_count' => ['required', 'integer', 'min:1'],
            'status' => ['sometimes', 'in:' . implode(',', self::STATUSES)],
        ]);

        $user = $request->user();
        $companyId = (int) $user->company_id;

        $reservation = DB::transaction(function () use (
            $validated,
            $user,
            $companyId
        ) {
            $branch = $this->validateWritableBranch(
                (int) $validated['branch_id'],
                $user,
                $companyId
            );

            $table = CafeTable::query()
                ->where('table_id', $validated['table_id'])
                ->where('branch_id', $branch->branch_id)
                ->lockForUpdate()
                ->first();

            if (!$table) {
                throw ValidationException::withMessages([
                    'table_id' => 'الطاولة غير موجودة في الفرع المحدد.',
                ]);
            }

            if ($table->status === 'OUT_OF_SERVICE') {
                throw ValidationException::withMessages([
                    'table_id' => 'الطاولة خارج الخدمة.',
                ]);
            }

            $this->validateCustomer(
                (int) $validated['customer_id'],
                $companyId
            );

            if ((int) $validated['guests_count'] > (int) $table->capacity) {
                throw ValidationException::withMessages([
                    'guests_count' => 'عدد الضيوف أكبر من سعة الطاولة.',
                ]);
            }

            $this->validateNoConflict(
                (int) $table->table_id,
                $validated['start_at'],
                $validated['end_at']
            );

            return Reservation::create([
                'branch_id' => $branch->branch_id,
                'table_id' => $table->table_id,
                'customer_id' => $validated['customer_id'],
                'start_at' => $validated['start_at'],
                'end_at' => $validated['end_at'],
                'guests_count' => $validated['guests_count'],
                'status' => $validated['status'] ?? 'PENDING',
            ]);
        });

        $reservation->load([
            'branch:branch_id,branch_name,branch_code',
            'table:table_id,branch_id,table_code,capacity',
            'customer:customer_id,full_name,phone,email',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء الحجز بنجاح.',
            'data' => $reservation,
        ], 201);
    }

    /**
     * عرض تفاصيل حجز.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $reservation = $this->findAccessibleReservation($request, $id);

        $reservation->load([
            'branch:branch_id,branch_name,branch_code',
            'table:table_id,branch_id,table_code,capacity',
            'customer:customer_id,full_name,phone,email',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات الحجز بنجاح.',
            'data' => $reservation,
        ]);
    }

    /**
     * تعديل حجز.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'table_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'customer_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'start_at' => ['sometimes', 'required', 'date'],
            'end_at' => ['sometimes', 'required', 'date'],
            'guests_count' => ['sometimes', 'required', 'integer', 'min:1'],
            'status' => ['sometimes', 'required', 'in:' . implode(',', self::STATUSES)],
        ]);

        if (empty($validated)) {
            throw ValidationException::withMessages([
                'reservation' => 'لم يتم إرسال أي بيانات للتعديل.',
            ]);
        }

        $user = $request->user();
        $companyId = (int) $user->company_id;

        $reservation = DB::transaction(function () use (
            $request,
            $id,
            $validated,
            $user,
            $companyId
        ) {
            $reservation = $this->findAccessibleReservation(
                $request,
                $id,
                true
            );

            $data = array_merge($reservation->only([
                'branch_id',
                'table_id',
                'customer_id',
                'start_at',
                'end_at',
                'guests_count',
                'status',
            ]), $validated);

         
            if (
                \Illuminate\Support\Carbon::parse($data['end_at'])
                    ->lessThanOrEqualTo(\Illuminate\Support\Carbon::parse($data['start_at']))
            ) {
                throw ValidationException::withMessages([
                    'end_at' => 'وقت نهاية الحجز يجب أن يكون بعد وقت البداية.',
                ]);
            }


            $branch = $this->validateWritableBranch(
                (int) $data['branch_id'],
                $user,
                $companyId
            );

            $table = CafeTable::query()
                ->where('table_id', $data['table_id'])
                ->where('branch_id', $branch->branch_id)
                ->lockForUpdate()
                ->first();

            if (!$table) {
                throw ValidationException::withMessages([
                    'table_id' => 'الطاولة غير موجودة في الفرع المحدد.',
                ]);
            }

            if ($table->status === 'OUT_OF_SERVICE') {
                throw ValidationException::withMessages([
                    'table_id' => 'الطاولة خارج الخدمة.',
                ]);
            }

            $this->validateCustomer(
                (int) $data['customer_id'],
                $companyId
            );

            if ((int) $data['guests_count'] > (int) $table->capacity) {
                throw ValidationException::withMessages([
                    'guests_count' => 'عدد الضيوف أكبر من سعة الطاولة.',
                ]);
            }

            $this->validateNoConflict(
                (int) $table->table_id,
                $data['start_at'],
                $data['end_at'],
                $reservation->reservation_id
            );

            $reservation->update([
                'branch_id' => $branch->branch_id,
                'table_id' => $table->table_id,
                'customer_id' => $data['customer_id'],
                'start_at' => $data['start_at'],
                'end_at' => $data['end_at'],
                'guests_count' => $data['guests_count'],
                'status' => $data['status'],
            ]);

            return $reservation;
        });

        $reservation->load([
            'branch:branch_id,branch_name,branch_code',
            'table:table_id,branch_id,table_code,capacity',
            'customer:customer_id,full_name,phone,email',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم تعديل الحجز بنجاح.',
            'data' => $reservation,
        ]);
    }

    /**
     * حذف حجز.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::transaction(function () use ($request, $id) {
            $reservation = $this->findAccessibleReservation(
                $request,
                $id,
                true
            );

            $this->validateWritableBranch(
                (int) $reservation->branch_id,
                $request->user(),
                (int) $request->user()->company_id
            );

            $reservation->delete();
        });

        return response()->json([
            'status' => 'success',
            'message' => 'تم حذف الحجز بنجاح.',
        ]);
    }

    /**
     * التحقق من الفرع وصلاحية التنفيذ.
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
     * التحقق من العميل.
     */
    private function validateCustomer(
        int $customerId,
        int $companyId
    ): Customer {
        $customer = Customer::query()
            ->where('customer_id', $customerId)
            ->where('company_id', $companyId)
            ->where('is_active', true)
            ->first();

        if (!$customer) {
            throw ValidationException::withMessages([
                'customer_id' => 'العميل غير موجود أو غير نشط ضمن شركتك.',
            ]);
        }

        return $customer;
    }

    /**
     * منع تداخل الحجوزات للطاولة نفسها.
     */
    private function validateNoConflict(
        int $tableId,
        string $startAt,
        string $endAt,
        ?int $ignoreId = null
    ): void {
        $query = Reservation::query()
            ->where('table_id', $tableId)
            ->whereIn('status', ['PENDING', 'CONFIRMED', 'SEATED'])
            ->where('start_at', '<', $endAt)
            ->where('end_at', '>', $startAt);

        if ($ignoreId !== null) {
            $query->where('reservation_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'start_at' => 'الطاولة محجوزة بالفعل خلال الفترة المحددة.',
            ]);
        }
    }

    /**
     * جلب حجز ضمن فروع المستخدم.
     */
    private function findAccessibleReservation(
        Request $request,
        int $id,
        bool $canTransact = false
    ): Reservation {
        $user = $request->user();

        $query = Reservation::query()
            ->where('reservation_id', $id)
            ->whereHas('branch', function ($branchQuery) use ($user) {
                $branchQuery->where('company_id', $user->company_id);
            });

        $query->whereIn('branch_id', function ($subQuery) use (
            $user,
            $canTransact
        ) {
            $subQuery->select('branch_id')
                ->from('erp.user_branch_access')
                ->where('user_id', $user->user_id);

            if ($canTransact) {
                $subQuery->where('can_transact', true);
            } else {
                $subQuery->where(function ($accessQuery) {
                    $accessQuery->where('can_view', true)
                        ->orWhere('can_transact', true);
                });
            }
        });

        return $query->firstOrFail();
    }
}
