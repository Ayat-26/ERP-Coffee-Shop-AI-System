<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\CashRegister;
use App\Models\PosTerminal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PosTerminalController extends Controller
{
    /**
     * عرض أجهزة نقطة البيع ضمن الشركة والفروع المسموح للمستخدم بالوصول إليها.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        if (!$companyId) {
            throw ValidationException::withMessages([
                'company' => 'المستخدم غير مرتبط بشركة.',
            ]);
        }

        $validated = $request->validate([
            'branch_id' => ['nullable', 'integer'],
            'is_active' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $accessibleBranchIds = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->pluck('branch_id');

        $query = PosTerminal::query()
            ->where('company_id', $companyId)
            ->whereIn('branch_id', $accessibleBranchIds)
            ->with([
                'branch',
                'cashRegister.cashAccount',
            ])
            ->orderBy('branch_id')
            ->orderBy('terminal_name');

        if (!empty($validated['branch_id'])) {
            $query->where('branch_id', $validated['branch_id']);
        }

        if (array_key_exists('is_active', $validated)) {
            $query->where('is_active', $validated['is_active']);
        }

        $terminals = $query->paginate(
            $validated['per_page'] ?? 15
        );

        return response()->json([
            'message' => 'تم جلب أجهزة نقطة البيع بنجاح.',
            'data' => $terminals,
        ]);
    }

    /**
 * جلب أدراج الصندوق النشطة التابعة لفرع محدد.
 */
public function cashRegisters(Request $request): JsonResponse
{
    $user = $request->user();

    $validated = $request->validate([
        'branch_id' => ['required', 'integer'],
    ]);

    $branch = Branch::query()
        ->where('branch_id', $validated['branch_id'])
        ->where('company_id', $user->company_id)
        ->where('is_active', true)
        ->first();

    if (!$branch) {
        throw ValidationException::withMessages([
            'branch_id' => 'الفرع غير موجود أو غير نشط.',
        ]);
    }

    $hasAccess = DB::table('erp.user_branch_access')
        ->where('user_id', $user->user_id)
        ->where('branch_id', $branch->branch_id)
        ->where(function ($query) {
            $query->where('can_view', true)
                ->orWhere('can_transact', true);
        })
        ->exists();

    if (!$hasAccess) {
        abort(403, 'ليس لديك صلاحية الوصول إلى هذا الفرع.');
    }

    $cashRegisters = CashRegister::query()
        ->where('company_id', $user->company_id)
        ->where('branch_id', $branch->branch_id)
        ->where('is_active', true)
        ->whereHas('cashAccount', function ($query) use ($user, $branch) {
            $query->where('company_id', $user->company_id)
                ->where('branch_id', $branch->branch_id)
                ->where('is_active', true);
        })
        ->orderBy('register_name')
        ->get([
            'cash_register_id',
            'register_code',
            'register_name',
            'branch_id',
        ]);

    return response()->json([
        'message' => 'تم جلب أدراج الصندوق بنجاح.',
        'data' => $cashRegisters,
    ]);
}

    /**
     * تسجيل جهاز نقطة بيع جديد.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['required', 'integer'],
            'cash_register_id' => ['required', 'integer'],
            'terminal_code' => ['required', 'string', 'max:30'],
            'terminal_name' => ['required', 'string', 'max:120'],
            'device_serial' => ['nullable', 'string', 'max:120'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $user = $request->user();
        $companyId = (int) $user->company_id;
        $userId = (int) $user->user_id;

        if (!$companyId) {
            throw ValidationException::withMessages([
                'company' => 'المستخدم غير مرتبط بشركة.',
            ]);
        }

        $terminal = DB::transaction(function () use (
            $validated,
            $companyId,
            $userId
        ) {
            $branch = Branch::query()
                ->where('branch_id', $validated['branch_id'])
                ->where('company_id', $companyId)
                ->where('is_active', true)
                ->first();

            if (!$branch) {
                throw ValidationException::withMessages([
                    'branch_id' => 'الفرع غير موجود أو غير نشط ضمن شركتك.',
                ]);
            }

            $hasTransactionAccess = DB::table('erp.user_branch_access')
                ->where('user_id', $userId)
                ->where('branch_id', $branch->branch_id)
                ->where('can_transact', true)
                ->exists();

            if (!$hasTransactionAccess) {
                throw ValidationException::withMessages([
                    'branch_id' => 'لا تملك صلاحية تسجيل أجهزة نقطة البيع في هذا الفرع.',
                ]);
            }

            $cashRegister = CashRegister::query()
                ->where('cash_register_id', $validated['cash_register_id'])
                ->where('company_id', $companyId)
                ->where('branch_id', $branch->branch_id)
                ->where('is_active', true)
                ->whereHas('cashAccount', function ($query) use (
                    $companyId,
                    $branch
                ) {
                    $query->where('company_id', $companyId)
                        ->where('branch_id', $branch->branch_id)
                        ->where('is_active', true);
                })
                ->lockForUpdate()
                ->first();

            if (!$cashRegister) {
                throw ValidationException::withMessages([
                    'cash_register_id' => 'درج الصندوق غير موجود أو غير نشط أو لا يتبع الشركة والفرع المحددين، أو أن حسابه النقدي غير نشط.',
                ]);
            }

            $codeExists = PosTerminal::query()
                ->where('branch_id', $branch->branch_id)
                ->where('terminal_code', $validated['terminal_code'])
                ->exists();

            if ($codeExists) {
                throw ValidationException::withMessages([
                    'terminal_code' => 'رمز جهاز نقطة البيع مستخدم مسبقًا في هذا الفرع.',
                ]);
            }

            return PosTerminal::create([
                'company_id' => $companyId,
                'branch_id' => $branch->branch_id,
                'cash_register_id' => $cashRegister->cash_register_id,
                'terminal_code' => $validated['terminal_code'],
                'terminal_name' => $validated['terminal_name'],
                'device_serial' => $validated['device_serial'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);
        });

        $terminal->load([
            'branch',
            'cashRegister.cashAccount',
        ]);

        return response()->json([
            'message' => 'تم تسجيل جهاز نقطة البيع بنجاح.',
            'data' => $terminal,
        ], 201);
    }

    /**
     * عرض تفاصيل جهاز محدد.
     */
 public function show(Request $request, string $terminalId): JsonResponse
{
    $terminalId = (int) $terminalId;

    $terminal = $this->findAccessibleTerminal(
        $request,
        $terminalId,
        false
    );

    $terminal->load([
        'branch',
        'cashRegister.cashAccount',
    ]);

    return response()->json([
        'message' => 'تم جلب بيانات جهاز نقطة البيع بنجاح.',
        'data' => $terminal,
    ]);
}
    /**
     * تعديل بيانات جهاز نقطة البيع.
     */
    public function update(Request $request, int $terminalId): JsonResponse
    {
        $validated = $request->validate([
            'branch_id' => ['sometimes', 'required', 'integer'],
            'cash_register_id' => ['sometimes', 'required', 'integer'],
            'terminal_code' => ['sometimes', 'required', 'string', 'max:30'],
            'terminal_name' => ['sometimes', 'required', 'string', 'max:120'],
            'device_serial' => ['sometimes', 'nullable', 'string', 'max:120'],
        ]) ;

        if (empty($validated)) {
            throw ValidationException::withMessages([
                'terminal' => 'لم يتم إرسال أي بيانات للتعديل.',
            ]);
        }

        $user = $request->user();

        $terminal = DB::transaction(function () use (
            $request,
            $terminalId,
            $validated,
            $user
        ) {
            $terminal = $this->findAccessibleTerminal(
                $request,
                $terminalId,
                true,
                true
            );

            $targetBranchId = $validated['branch_id']
                ?? $terminal->branch_id;

            $branchChanged = (int) $targetBranchId !== (int) $terminal->branch_id;

            if ($branchChanged) {
                if ($terminal->sessions()->exists()) {
                    throw ValidationException::withMessages([
                        'branch_id' => 'لا يمكن نقل الجهاز إلى فرع آخر لوجود جلسات مرتبطة به.',
                    ]);
                }

                $branch = Branch::query()
                    ->where('branch_id', $targetBranchId)
                    ->where('company_id', $terminal->company_id)
                    ->where('is_active', true)
                    ->first();

                if (!$branch) {
                    throw ValidationException::withMessages([
                        'branch_id' => 'الفرع المحدد غير موجود أو غير نشط ضمن شركتك.',
                    ]);
                }

                $hasAccess = DB::table('erp.user_branch_access')
                    ->where('user_id', $user->user_id)
                    ->where('branch_id', $targetBranchId)
                    ->where('can_transact', true)
                    ->exists();

                if (!$hasAccess) {
                    throw ValidationException::withMessages([
                        'branch_id' => 'لا تملك صلاحية تنفيذ العمليات في الفرع المحدد.',
                    ]);
                }
            }

            $terminalCode = $validated['terminal_code']
                ?? $terminal->terminal_code;

            $codeExists = PosTerminal::query()
                ->where('branch_id', $targetBranchId)
                ->where('terminal_code', $terminalCode)
                ->where('terminal_id', '!=', $terminal->terminal_id)
                ->exists();

            if ($codeExists) {
                throw ValidationException::withMessages([
                    'terminal_code' => 'رمز جهاز نقطة البيع مستخدم مسبقًا في هذا الفرع.',
                ]);
            }

            $targetCashRegisterId = $validated['cash_register_id']
                ?? $terminal->cash_register_id;

            if (!$targetCashRegisterId) {
                throw ValidationException::withMessages([
                    'cash_register_id' => 'يجب تحديد درج صندوق للجهاز.',
                ]);
            }

            $registerChanged = (int) $targetCashRegisterId
                !== (int) $terminal->cash_register_id;

            if ($registerChanged) {
                $hasOpenSession = $terminal->sessions()
                    ->where('status', 'OPEN')
                    ->exists();

                if ($hasOpenSession) {
                    throw ValidationException::withMessages([
                        'cash_register_id' => 'لا يمكن تغيير درج الصندوق أثناء وجود جلسة مفتوحة على الجهاز.',
                    ]);
                }
            }

            $cashRegister = CashRegister::query()
                ->where('cash_register_id', $targetCashRegisterId)
                ->where('company_id', $terminal->company_id)
                ->where('branch_id', $targetBranchId)
                ->where('is_active', true)
                ->whereHas('cashAccount', function ($query) use (
                    $terminal,
                    $targetBranchId
                ) {
                    $query->where('company_id', $terminal->company_id)
                        ->where('branch_id', $targetBranchId)
                        ->where('is_active', true);
                })
                ->lockForUpdate()
                ->first();

            if (!$cashRegister) {
                throw ValidationException::withMessages([
                    'cash_register_id' => 'درج الصندوق غير صالح أو غير نشط أو لا يتبع الفرع المحدد، أو أن حسابه النقدي غير نشط.',
                ]);
            }

            $updateData = $validated;

            $updateData['cash_register_id'] = $cashRegister->cash_register_id;

            $terminal->update($updateData);

            return $terminal;
        });

        $terminal->load([
            'branch',
            'cashRegister.cashAccount',
        ]);

        return response()->json([
            'message' => 'تم تعديل بيانات جهاز نقطة البيع بنجاح.',
            'data' => $terminal,
        ]);
    }

    /**
     * تفعيل أو تعطيل جهاز نقطة البيع.
     */
    public function toggleStatus(
        Request $request,
        int $terminalId
    ): JsonResponse {
        $terminal = DB::transaction(function () use (
            $request,
            $terminalId
        ) {
            $terminal = $this->findAccessibleTerminal(
                $request,
                $terminalId,
                true,
                true
            );

            $newStatus = !$terminal->is_active;

            if (!$newStatus) {
                $hasOpenSession = $terminal->sessions()
                    ->where('status', 'OPEN')
                    ->exists();

                if ($hasOpenSession) {
                    throw ValidationException::withMessages([
                        'terminal' => 'لا يمكن تعطيل الجهاز لوجود جلسة مفتوحة عليه. أغلق الجلسة أولاً.',
                    ]);
                }
            } else {
                $branchIsActive = Branch::query()
                    ->where('branch_id', $terminal->branch_id)
                    ->where('company_id', $terminal->company_id)
                    ->where('is_active', true)
                    ->exists();

                if (!$branchIsActive) {
                    throw ValidationException::withMessages([
                        'terminal' => 'لا يمكن تفعيل الجهاز لأن الفرع غير نشط.',
                    ]);
                }

                $cashRegisterIsValid = CashRegister::query()
                    ->where('cash_register_id', $terminal->cash_register_id)
                    ->where('company_id', $terminal->company_id)
                    ->where('branch_id', $terminal->branch_id)
                    ->where('is_active', true)
                    ->whereHas('cashAccount', function ($query) use ($terminal) {
                        $query->where('company_id', $terminal->company_id)
                            ->where('branch_id', $terminal->branch_id)
                            ->where('is_active', true);
                    })
                    ->exists();

                if (!$cashRegisterIsValid) {
                    throw ValidationException::withMessages([
                        'terminal' => 'لا يمكن تفعيل الجهاز لعدم وجود درج صندوق صالح ونشط مرتبط به.',
                    ]);
                }
            }

            $terminal->update([
                'is_active' => $newStatus,
            ]);

            return $terminal;
        });

        $terminal->load([
            'branch',
            'cashRegister.cashAccount',
        ]);

        return response()->json([
            'message' => $terminal->is_active
                ? 'تم تفعيل جهاز نقطة البيع بنجاح.'
                : 'تم تعطيل جهاز نقطة البيع بنجاح.',
            'data' => $terminal,
        ]);
    }

    /**
     * حذف جهاز نقطة البيع إذا لم تكن له جلسات مرتبطة.
     */
    public function destroy(Request $request, int $terminalId): JsonResponse
    {
        DB::transaction(function () use ($request, $terminalId) {
            $terminal = $this->findAccessibleTerminal(
                $request,
                $terminalId,
                true,
                true
            );

            if ($terminal->sessions()->exists()) {
                throw ValidationException::withMessages([
                    'terminal' => 'لا يمكن حذف الجهاز لوجود جلسات مرتبطة به. يمكنك تعطيله بدلاً من حذفه.',
                ]);
            }

            $terminal->delete();
        });

        return response()->json([
            'message' => 'تم حذف جهاز نقطة البيع بنجاح.',
        ]);
    }

    /**
     * جلب الجهاز بعد التحقق من الشركة وصلاحية الوصول إلى الفرع.
     *
     * $canTransact = true يتطلب صلاحية تنفيذ العمليات.
     * $lock = true يقفل سجل الجهاز أثناء المعاملة.
     */
    private function findAccessibleTerminal(
        Request $request,
        int $terminalId,
        bool $canTransact = false,
        bool $lock = false
    ): PosTerminal {
        $user = $request->user();

        $query = PosTerminal::query()
            ->where('terminal_id', $terminalId)
            ->where('company_id', $user->company_id);

        if ($lock) {
            $query->lockForUpdate();
        }

        $terminal = $query->firstOrFail();

        $accessQuery = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where('branch_id', $terminal->branch_id);

        if ($canTransact) {
            $accessQuery->where('can_transact', true);
        } else {
            $accessQuery->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            });
        }

        if (!$accessQuery->exists()) {
            abort(403, 'لا تملك صلاحية الوصول إلى جهاز نقطة البيع في هذا الفرع.');
        }

        return $terminal;
    }
}
