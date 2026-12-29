<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\CafeTable;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CafeTableController extends Controller
{
    private const STATUSES = [
        'AVAILABLE',
        'OCCUPIED',
        'RESERVED',
        'OUT_OF_SERVICE',
    ];

    /**
     * عرض الطاولات والإحصائيات ضمن الفروع المتاحة للمستخدم.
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
            'branch_id' => ['nullable', 'integer'],
            'status' => ['nullable', 'in:AVAILABLE,OCCUPIED,RESERVED,OUT_OF_SERVICE'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $accessibleBranchIds = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->pluck('branch_id');

        $baseQuery = CafeTable::query()
            ->whereIn('branch_id', $accessibleBranchIds)
            ->whereHas('branch', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            });

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'available' => (clone $baseQuery)
                ->where('status', 'AVAILABLE')->count(),
            'occupied' => (clone $baseQuery)
                ->where('status', 'OCCUPIED')->count(),
            'reserved' => (clone $baseQuery)
                ->where('status', 'RESERVED')->count(),
            'out_of_service' => (clone $baseQuery)
                ->where('status', 'OUT_OF_SERVICE')->count(),
        ];

        $query = (clone $baseQuery)
            ->with('branch:branch_id,branch_name,branch_code')
            ->withCount('orders');

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where('table_code', 'ilike', "%{$search}%");
        }

        if (!empty($validated['branch_id'])) {
            $query->where('branch_id', $validated['branch_id']);
        }

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        $tables = $query
            ->orderBy('branch_id')
            ->orderBy('table_code')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب طاولات المقهى بنجاح.',
            'data' => [
                'items' => $tables->items(),
                'pagination' => [
                    'current_page' => $tables->currentPage(),
                    'last_page' => $tables->lastPage(),
                    'per_page' => $tables->perPage(),
                    'total' => $tables->total(),
                ],
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * إنشاء طاولة جديدة.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['required', 'integer'],
            'table_code' => ['required', 'string', 'max:100'],
            'capacity' => ['required', 'integer', 'min:1'],
            'status' => ['sometimes', 'required', 'in:AVAILABLE,OCCUPIED,RESERVED,OUT_OF_SERVICE'],
        ]);

        $user = $request->user();
        $companyId = (int) $user->company_id;

        if (!$companyId) {
            abort(403, 'المستخدم غير مرتبط بشركة.');
        }

        $branch = $this->validateWritableBranch(
            (int) $validated['branch_id'],
            $user,
            $companyId
        );

        $tableCode = trim($validated['table_code']);

        $this->validateUniqueCode(
            $branch->branch_id,
            $tableCode
        );

        try {
            $table = CafeTable::create([
                'branch_id' => $branch->branch_id,
                'table_code' => $tableCode,
                'capacity' => $validated['capacity'],
                'status' => $validated['status'] ?? 'AVAILABLE',
            ]);
        } catch (QueryException $exception) {
            if ($this->isUniqueViolation($exception)) {
                throw ValidationException::withMessages([
                    'table_code' => 'رمز الطاولة مستخدم بالفعل في هذا الفرع.',
                ]);
            }

            throw $exception;
        }

        $table->load('branch:branch_id,branch_name,branch_code');
        $table->loadCount('orders');

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء الطاولة بنجاح.',
            'data' => $table,
        ], 201);
    }

    /**
     * عرض تفاصيل طاولة.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $table = $this->findAccessibleTable($request, $id);

        $table->load('branch:branch_id,branch_name,branch_code');
        $table->loadCount('orders');

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات الطاولة بنجاح.',
            'data' => $table,
        ]);
    }

    /**
     * تعديل بيانات طاولة.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['sometimes', 'required', 'integer'],
            'table_code' => ['sometimes', 'required', 'string', 'max:100'],
            'capacity' => ['sometimes', 'required', 'integer', 'min:1'],
            'status' => ['sometimes', 'required', 'in:AVAILABLE,OCCUPIED,RESERVED,OUT_OF_SERVICE'],
        ]);

        if (empty($validated)) {
            throw ValidationException::withMessages([
                'table' => 'لم يتم إرسال أي بيانات للتعديل.',
            ]);
        }

        $user = $request->user();
        $companyId = (int) $user->company_id;

        $table = DB::transaction(function () use (
            $request,
            $id,
            $validated,
            $user,
            $companyId
        ) {
            $table = $this->findAccessibleTable(
                $request,
                $id,
                true
            );

            $targetBranchId = (int) (
                $validated['branch_id'] ?? $table->branch_id
            );

            if (
                $targetBranchId !== (int) $table->branch_id
                && $table->orders()->exists()
            ) {
                throw ValidationException::withMessages([
                    'branch_id' => 'لا يمكن نقل الطاولة إلى فرع آخر لارتباطها بطلبات سابقة.',
                ]);
            }

            $branch = $this->validateWritableBranch(
                $targetBranchId,
                $user,
                $companyId
            );

            $tableCode = trim(
                $validated['table_code'] ?? $table->table_code
            );

            $this->validateUniqueCode(
                $branch->branch_id,
                $tableCode,
                $table->table_id
            );

            $table->update([
                'branch_id' => $branch->branch_id,
                'table_code' => $tableCode,
                'capacity' => $validated['capacity'] ?? $table->capacity,
                'status' => $validated['status'] ?? $table->status,
            ]);

            return $table;
        });

        $table->load('branch:branch_id,branch_name,branch_code');
        $table->loadCount('orders');

        return response()->json([
            'status' => 'success',
            'message' => 'تم تعديل بيانات الطاولة بنجاح.',
            'data' => $table,
        ]);
    }

    /**
     * حذف طاولة غير مرتبطة بطلبات.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::transaction(function () use ($request, $id) {
            $table = $this->findAccessibleTable(
                $request,
                $id,
                true
            );

            $this->validateWritableBranch(
                (int) $table->branch_id,
                $request->user(),
                (int) $request->user()->company_id
            );

            if ($table->orders()->exists()) {
                abort(
                    409,
                    'لا يمكن حذف الطاولة لارتباطها بطلبات. يمكنك تغيير حالتها إلى خارج الخدمة بدلاً من حذفها.'
                );
            }

            $table->delete();
        });

        return response()->json([
            'status' => 'success',
            'message' => 'تم حذف الطاولة بنجاح.',
        ]);
    }

    /**
     * التحقق من الفرع وصلاحية تنفيذ العمليات فيه.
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
     * التحقق من عدم تكرار رمز الطاولة داخل الفرع.
     */
    private function validateUniqueCode(
        int $branchId,
        string $tableCode,
        ?int $ignoreId = null
    ): void {
        $query = CafeTable::query()
            ->where('branch_id', $branchId)
            ->whereRaw(
                'LOWER(TRIM(table_code)) = LOWER(?)',
                [$tableCode]
            );

        if ($ignoreId !== null) {
            $query->where('table_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'table_code' => 'يوجد طاولة بهذا الرمز في الفرع المحدد.',
            ]);
        }
    }

    /**
     * جلب طاولة ضمن الشركة والفروع التي يستطيع المستخدم الوصول إليها.
     */
    private function findAccessibleTable(
        Request $request,
        int $id,
        bool $canTransact = false
    ): CafeTable {
        $user = $request->user();

        $query = CafeTable::query()
            ->where('table_id', $id)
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

    /**
     * اكتشاف تعارض المفتاح الفريد في PostgreSQL.
     */
    private function isUniqueViolation(QueryException $exception): bool
    {
        return ($exception->errorInfo[0] ?? null) === '23505';
    }
}
