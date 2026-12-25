<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\PosSession;
use App\Models\PosTerminal;
use App\Models\Shift;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class POSSessionController extends Controller
{
    /**
     * عرض جلسات نقاط البيع المتاحة للمستخدم.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'branch_id' => ['nullable', 'integer'],
            'terminal_id' => ['nullable', 'integer'],
            'status' => ['nullable', 'in:OPEN,CLOSED'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $accessibleBranchIds = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->pluck('branch_id');

        $query = PosSession::query()
            ->whereHas('terminal', function ($terminalQuery) use (
                $user,
                $accessibleBranchIds
            ) {
                $terminalQuery
                    ->where('company_id', $user->company_id)
                    ->whereIn('branch_id', $accessibleBranchIds);
            })
            ->with([
                'terminal.branch',
                'shift.employee',
                'opener',
                'closer',
            ])
            ->latest('opened_at');

        if (!empty($validated['branch_id'])) {
            $query->whereHas('terminal', function ($terminalQuery) use ($validated) {
                $terminalQuery->where(
                    'branch_id',
                    $validated['branch_id']
                );
            });
        }

        if (!empty($validated['terminal_id'])) {
            $query->where(
                'terminal_id',
                $validated['terminal_id']
            );
        }

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        $sessions = $query->paginate(
            $validated['per_page'] ?? 15
        );

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب جلسات نقاط البيع بنجاح.',
            'data' => $sessions,
        ]);
    }

    /**
     * فتح جلسة جديدة لنقطة البيع.
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'terminal_id' => ['required', 'integer'],
            'shift_id' => ['nullable', 'integer'],
            'opening_cash' => ['required', 'numeric', 'min:0'],
        ]);

        $session = DB::transaction(function () use (
            $validated,
            $user
        ) {
            /*
             * قفل نقطة البيع لمنع فتح جلستين متزامنتين عليها.
             */
            $terminal = PosTerminal::query()
                ->where('terminal_id', $validated['terminal_id'])
                ->where('company_id', $user->company_id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!$terminal->is_active) {
                abort(422, 'نقطة البيع غير مفعّلة.');
            }

            /*
             * التحقق من صلاحية المستخدم لإجراء العمليات في الفرع.
             */
            $canTransact = DB::table('erp.user_branch_access')
                ->where('user_id', $user->user_id)
                ->where('branch_id', $terminal->branch_id)
                ->where('can_transact', true)
                ->exists();

            if (!$canTransact) {
                abort(403, 'ليس لديك صلاحية لإجراء عمليات في هذا الفرع.');
            }

            /*
             * التأكد من عدم وجود جلسة مفتوحة على نقطة البيع.
             */
            $hasOpenSession = PosSession::query()
                ->where('terminal_id', $terminal->terminal_id)
                ->where('status', 'OPEN')
                ->exists();

            if ($hasOpenSession) {
                abort(422, 'توجد جلسة مفتوحة بالفعل على نقطة البيع هذه.');
            }

            /*
             * التحقق من الوردية إذا تم إرسال shift_id.
             */
            $shiftId = null;

            if (!empty($validated['shift_id'])) {
                $shift = Shift::query()
                    ->where('shift_id', $validated['shift_id'])
                    ->where('company_id', $user->company_id)
                    ->where('branch_id', $terminal->branch_id)
                    ->where('status', 'OPEN')
                    ->lockForUpdate()
                    ->first();

                if (!$shift) {
                    abort(422, 'الوردية غير موجودة أو غير مفتوحة أو لا تتبع فرع نقطة البيع.');
                }

                $shiftId = $shift->shift_id;
            }

            return PosSession::create([
                'terminal_id' => $terminal->terminal_id,
                'shift_id' => $shiftId,
                'opened_by' => $user->user_id,
                'opened_at' => now(),
                'opening_cash' => $validated['opening_cash'],
                'status' => 'OPEN',
            ]);
        });

        $session->load([
            'terminal.branch',
            'shift.employee',
            'opener',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم فتح جلسة نقطة البيع بنجاح.',
            'data' => $session,
        ], 201);
    }

    /**
     * إغلاق جلسة نقطة البيع.
     */
    public function close(Request $request, int $sessionId): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'closing_cash' => ['required', 'numeric', 'min:0'],
        ]);

        $session = DB::transaction(function () use (
            $sessionId,
            $validated,
            $user
        ) {
            $session = PosSession::query()
                ->where('session_id', $sessionId)
                ->lockForUpdate()
                ->firstOrFail();

            $terminal = PosTerminal::query()
                ->where('terminal_id', $session->terminal_id)
                ->where('company_id', $user->company_id)
                ->firstOrFail();

            $canTransact = DB::table('erp.user_branch_access')
                ->where('user_id', $user->user_id)
                ->where('branch_id', $terminal->branch_id)
                ->where('can_transact', true)
                ->exists();

            if (!$canTransact) {
                abort(403, 'ليس لديك صلاحية لإغلاق جلسات نقاط البيع في هذا الفرع.');
            }

            if ($session->status !== 'OPEN') {
                abort(422, 'جلسة نقطة البيع مغلقة بالفعل.');
            }

            $session->update([
                'closed_by' => $user->user_id,
                'closed_at' => now(),
                'closing_cash' => $validated['closing_cash'],
                'status' => 'CLOSED',
            ]);

            return $session;
        });

        $session->load([
            'terminal.branch',
            'shift.employee',
            'opener',
            'closer',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم إغلاق جلسة نقطة البيع بنجاح.',
            'data' => $session,
        ]);
    }
}