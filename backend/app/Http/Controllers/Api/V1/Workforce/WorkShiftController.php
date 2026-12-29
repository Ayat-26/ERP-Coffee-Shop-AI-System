<?php

namespace App\Http\Controllers\Api\V1\Workforce;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\WorkShift;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class WorkShiftController extends Controller
{
    /**
     * عرض قوالب الورديات ضمن الفروع التي يستطيع المستخدم الوصول إليها.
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
            'status' => ['nullable', 'in:active,inactive'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $accessibleBranchIds = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->pluck('branch_id');

        $baseQuery = WorkShift::query()
            ->where('branch_id', '>', 0)
            ->whereIn('branch_id', $accessibleBranchIds)
            ->whereHas('branch', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            });

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'active' => (clone $baseQuery)
                ->where('is_active', true)
                ->count(),
            'inactive' => (clone $baseQuery)
                ->where('is_active', false)
                ->count(),
        ];

        $query = (clone $baseQuery)
            ->with('branch:branch_id,branch_name,branch_code')
            ->withCount('employeeSchedules');

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where('shift_name', 'like', "%{$search}%");
        }

        if (!empty($validated['branch_id'])) {
            $query->where('branch_id', $validated['branch_id']);
        }

        if (($validated['status'] ?? null) === 'active') {
            $query->where('is_active', true);
        } elseif (($validated['status'] ?? null) === 'inactive') {
            $query->where('is_active', false);
        }

        $workShifts = $query
            ->orderBy('branch_id')
            ->orderBy('start_time')
            ->orderBy('work_shift_id', 'desc')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب قوالب الورديات بنجاح.',
            'data' => [
                'items' => $workShifts->items(),
                'pagination' => [
                    'current_page' => $workShifts->currentPage(),
                    'last_page' => $workShifts->lastPage(),
                    'per_page' => $workShifts->perPage(),
                    'total' => $workShifts->total(),
                ],
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * إنشاء قالب وردية جديد.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['required', 'integer'],
            'shift_name' => ['required', 'string', 'max:80'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i'],
            'break_minutes' => ['required', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $user = $request->user();
        $companyId = (int) $user->company_id;

        if (!$companyId) {
            abort(403, 'المستخدم غير مرتبط بشركة.');
        }

        $workShift = DB::transaction(function () use (
            $validated,
            $user,
            $companyId
        ) {
            $branch = $this->validateWritableBranch(
                (int) $validated['branch_id'],
                $user,
                $companyId
            );

            $shiftName = trim($validated['shift_name']);

            $this->validateUniqueName(
                $branch->branch_id,
                $shiftName
            );

            return WorkShift::create([
                'branch_id' => $branch->branch_id,
                'shift_name' => $shiftName,
                'start_time' => $validated['start_time'],
                'end_time' => $validated['end_time'],
                'break_minutes' => $validated['break_minutes'],
                'is_active' => $validated['is_active'] ?? true,
            ]);
        });

        $workShift->load('branch:branch_id,branch_name,branch_code');
        $workShift->loadCount('employeeSchedules');

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء قالب الوردية بنجاح.',
            'data' => $workShift,
        ], 201);
    }

    /**
     * عرض قالب وردية محدد.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $workShift = $this->findAccessibleWorkShift(
            $request,
            $id
        );

        $workShift->load('branch:branch_id,branch_name,branch_code');
        $workShift->loadCount('employeeSchedules');

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات الوردية بنجاح.',
            'data' => $workShift,
        ]);
    }

    /**
     * تعديل قالب وردية.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['sometimes', 'required', 'integer'],
            'shift_name' => ['sometimes', 'required', 'string', 'max:80'],
            'start_time' => ['sometimes', 'required', 'date_format:H:i'],
            'end_time' => ['sometimes', 'required', 'date_format:H:i'],
            'break_minutes' => ['sometimes', 'required', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (empty($validated)) {
            throw ValidationException::withMessages([
                'work_shift' => 'لم يتم إرسال أي بيانات للتعديل.',
            ]);
        }

        $user = $request->user();
        $companyId = (int) $user->company_id;

        $workShift = DB::transaction(function () use (
            $request,
            $id,
            $validated,
            $user,
            $companyId
        ) {
            $workShift = $this->findAccessibleWorkShift(
                $request,
                $id,
                true
            );

            $targetBranchId = (int) (
                $validated['branch_id'] ?? $workShift->branch_id
            );
            if (
    $targetBranchId !== (int) $workShift->branch_id
    && $workShift->employeeSchedules()->exists()
) {
    throw ValidationException::withMessages([
        'branch_id' => 'لا يمكن نقل قالب الوردية إلى فرع آخر لارتباطه بجداول دوام الموظفين.',
    ]);
}

            $branch = $this->validateWritableBranch(
                $targetBranchId,
                $user,
                $companyId
            );

            $shiftName = trim(
                $validated['shift_name'] ?? $workShift->shift_name
            );

            $this->validateUniqueName(
                $branch->branch_id,
                $shiftName,
                $workShift->work_shift_id
            );

            $workShift->update([
                'branch_id' => $branch->branch_id,
                'shift_name' => $shiftName,
                'start_time' => $validated['start_time']
                    ?? $workShift->start_time,
                'end_time' => $validated['end_time']
                    ?? $workShift->end_time,
                'break_minutes' => $validated['break_minutes']
                    ?? $workShift->break_minutes,
                'is_active' => $validated['is_active']
                    ?? $workShift->is_active,
            ]);

            return $workShift;
        });

        $workShift->load('branch:branch_id,branch_name,branch_code');
        $workShift->loadCount('employeeSchedules');

        return response()->json([
            'status' => 'success',
            'message' => 'تم تعديل قالب الوردية بنجاح.',
            'data' => $workShift,
        ]);
    }

    /**
     * تفعيل أو تعطيل قالب وردية.
     */
    public function toggleStatus(Request $request, int $id): JsonResponse
    {
        $workShift = DB::transaction(function () use ($request, $id) {
            $workShift = $this->findAccessibleWorkShift(
                $request,
                $id,
                true
            );

            $this->validateWritableBranch(
                (int) $workShift->branch_id,
                $request->user(),
                (int) $request->user()->company_id
            );

            $workShift->update([
                'is_active' => !$workShift->is_active,
            ]);

            return $workShift;
        });

        $workShift->load('branch:branch_id,branch_name,branch_code');
        $workShift->loadCount('employeeSchedules');

        return response()->json([
            'status' => 'success',
            'message' => $workShift->is_active
                ? 'تم تفعيل قالب الوردية بنجاح.'
                : 'تم تعطيل قالب الوردية بنجاح.',
            'data' => $workShift,
        ]);
    }

    /**
     * حذف قالب وردية غير مستخدم في جداول دوام الموظفين.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::transaction(function () use ($request, $id) {
            $workShift = $this->findAccessibleWorkShift(
                $request,
                $id,
                true
            );

            $this->validateWritableBranch(
                (int) $workShift->branch_id,
                $request->user(),
                (int) $request->user()->company_id
            );

            if ($workShift->employeeSchedules()->exists()) {
                abort(409, 'لا يمكن حذف قالب الوردية لارتباطه بجداول دوام الموظفين. يمكنك تعطيله بدلًا من حذفه.');
            }

            try {
                $workShift->delete();
            } catch (QueryException $exception) {
                abort(409, 'لا يمكن حذف قالب الوردية لارتباطه ببيانات أخرى.');
            }
        });

        return response()->json([
            'status' => 'success',
            'message' => 'تم حذف قالب الوردية بنجاح.',
        ]);
    }

    /**
     * التحقق من أن الفرع تابع للشركة ونشط وأن المستخدم يملك صلاحية التعامل معه.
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
     * التحقق من عدم تكرار اسم الوردية داخل الفرع نفسه.
     */
  private function validateUniqueName(
    int $branchId,
    string $shiftName,
    ?int $ignoreId = null
): void {
    $shiftName = trim($shiftName);

    $query = WorkShift::query()
        ->where('branch_id', $branchId)
        ->whereRaw(
            'LOWER(TRIM(shift_name)) = LOWER(?)',
            [$shiftName]
        );

    if ($ignoreId !== null) {
        $query->where('work_shift_id', '!=', $ignoreId);
    }

    if ($query->exists()) {
        throw ValidationException::withMessages([
            'shift_name' => 'يوجد قالب وردية بهذا الاسم في الفرع المحدد.',
        ]);
    }
}

    /**
     * جلب قالب وردية ضمن شركة المستخدم والفروع التي يملك صلاحية عرضها.
     */
    private function findAccessibleWorkShift(
        Request $request,
        int $id,
        bool $canTransact = false
    ): WorkShift {
        $user = $request->user();

        $query = WorkShift::query()
            ->where('work_shift_id', $id)
            ->whereHas('branch', function ($branchQuery) use ($user) {
                $branchQuery->where('company_id', $user->company_id);
            });

        if ($canTransact) {
            $query->whereIn('branch_id', function ($subQuery) use ($user) {
                $subQuery->select('branch_id')
                    ->from('erp.user_branch_access')
                    ->where('user_id', $user->user_id)
                    ->where('can_transact', true);
            });
        } else {
            $query->whereIn('branch_id', function ($subQuery) use ($user) {
                $subQuery->select('branch_id')
                    ->from('erp.user_branch_access')
                    ->where('user_id', $user->user_id)
                    ->where(function ($accessQuery) {
                        $accessQuery->where('can_view', true)
                            ->orWhere('can_transact', true);
                    });
            });
        }

        return $query->firstOrFail();
    }
}
