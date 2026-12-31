<?php

namespace App\Http\Controllers\Api\V1\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CustomerController extends Controller
{
    /**
     * عرض العملاء والإحصائيات.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = (int) $request->user()->company_id;

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],
            'customer_type' => ['nullable', 'in:INDIVIDUAL,CORPORATE'],
            'is_active' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $baseQuery = Customer::query()
            ->where('company_id', $companyId);

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'active' => (clone $baseQuery)->where('is_active', true)->count(),
            'inactive' => (clone $baseQuery)->where('is_active', false)->count(),
            'individual' => (clone $baseQuery)
                ->where('customer_type', 'INDIVIDUAL')->count(),
            'corporate' => (clone $baseQuery)
                ->where('customer_type', 'CORPORATE')->count(),
        ];

        $query = (clone $baseQuery)
            ->with('addresses');

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'ilike', "%{$search}%")
                    ->orWhere('phone', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%")
                    ->orWhere('customer_no', 'ilike', "%{$search}%");
            });
        }

        if (!empty($validated['customer_type'])) {
            $query->where(
                'customer_type',
                $validated['customer_type']
            );
        }

        if (array_key_exists('is_active', $validated)) {
            $query->where('is_active', $validated['is_active']);
        }

        $customers = $query
            ->orderByDesc('customer_id')
            ->paginate($validated['per_page'] ?? 10);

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
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * عرض تفاصيل عميل.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $customer = Customer::query()
            ->where('company_id', $request->user()->company_id)
            ->with('addresses')
            ->where('customer_id', $id)
            ->firstOrFail();

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات العميل بنجاح.',
            'data' => $customer,
        ]);
    }

    /**
     * إنشاء عميل جديد.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:160'],
            'customer_type' => [
                'required',
                'in:INDIVIDUAL,CORPORATE',
            ],
            'tax_no' => ['nullable', 'string', 'max:80'],
            'notes' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $companyId = (int) $request->user()->company_id;

        $customer = DB::transaction(function () use (
            $validated,
            $companyId
        ) {
            // قفل مستقل لكل شركة لمنع توليد أرقام متكررة.
            DB::select(
                'SELECT pg_advisory_xact_lock(?, ?)',
                [20261231, $companyId]
            );

            $lastNumber = DB::table('erp.customers')
                ->where('company_id', $companyId)
                ->whereRaw("customer_no ~ '^CUS-[0-9]+$'")
                ->selectRaw(
                    "COALESCE(MAX(SUBSTRING(customer_no FROM 5)::BIGINT), 0) AS max_number"
                )
                ->value('max_number');

            $nextNumber = (int) $lastNumber + 1;

            $customerNo = 'CUS-' . str_pad(
                (string) $nextNumber,
                3,
                '0',
                STR_PAD_LEFT
            );

            return Customer::create([
                'company_id' => $companyId,
                'customer_no' => $customerNo,
                'full_name' => $validated['full_name'],
                'phone' => $validated['phone'] ?? null,
                'email' => $validated['email'] ?? null,
                'customer_type' => $validated['customer_type'],
                'tax_no' => $validated['tax_no'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);
        });

        $customer->load('addresses');

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء العميل بنجاح.',
            'data' => $customer,
        ], 201);
    }

    /**
     * تعديل بيانات عميل.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => ['sometimes', 'required', 'string', 'max:160'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:40'],
            'email' => ['sometimes', 'nullable', 'email', 'max:160'],
            'customer_type' => [
                'sometimes',
                'required',
                'in:INDIVIDUAL,CORPORATE',
            ],
            'tax_no' => ['sometimes', 'nullable', 'string', 'max:80'],
            'notes' => ['sometimes', 'nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (empty($validated)) {
            throw ValidationException::withMessages([
                'customer' => 'لم يتم إرسال أي بيانات للتعديل.',
            ]);
        }

        $customer = Customer::query()
            ->where('company_id', $request->user()->company_id)
            ->where('customer_id', $id)
            ->firstOrFail();

        $customer->update($validated);

        $customer->load('addresses');

        return response()->json([
            'status' => 'success',
            'message' => 'تم تعديل بيانات العميل بنجاح.',
            'data' => $customer,
        ]);
    }

    /**
     * حذف عميل.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $customer = Customer::query()
            ->where('company_id', $request->user()->company_id)
            ->where('customer_id', $id)
            ->firstOrFail();

        $hasRelatedData =
            $customer->orders()->exists()
            || $customer->receipts()->exists()
            || $customer->segmentations()->exists()
            || $customer->addresses()->exists()
            || $customer->feedback()->exists();

        if ($hasRelatedData) {
            throw ValidationException::withMessages([
                'customer' => 'لا يمكن حذف العميل لارتباطه ببيانات أخرى. يمكنك تعطيل حسابه بدلًا من حذفه.',
            ]);
        }

        $customer->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'تم حذف العميل بنجاح.',
        ]);
    }
}
