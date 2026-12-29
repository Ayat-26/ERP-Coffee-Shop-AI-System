<?php

namespace App\Http\Controllers\Api\V1\Delivery;

use App\Http\Controllers\Controller;
use App\Models\DeliveryPersonnel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DeliveryPersonnelController extends Controller
{
    /**
     * عرض مندوبي التوصيل والإحصائيات.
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
            'is_active' => ['nullable', 'boolean'],
            'vehicle_type' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $baseQuery = DeliveryPersonnel::query()
            ->where('company_id', $companyId);

        $stats = [
            'total' => (clone $baseQuery)->count(),

            'active' => (clone $baseQuery)
                ->where('is_active', true)
                ->count(),

            'inactive' => (clone $baseQuery)
                ->where('is_active', false)
                ->count(),

            'with_deliveries' => (clone $baseQuery)
                ->whereHas('deliveries', function ($query) {
                    $query->whereIn('status', [
                        'ASSIGNED',
                        'PICKED_UP',
                        'ON_THE_WAY',
                    ]);
                })
                ->count(),
        ];

        $query = (clone $baseQuery)
            ->withCount('deliveries');

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'ilike', "%{$search}%")
                    ->orWhere('phone', 'ilike', "%{$search}%")
                    ->orWhere('vehicle_plate', 'ilike', "%{$search}%");
            });
        }

        if (array_key_exists('is_active', $validated)) {
            $query->where(
                'is_active',
                filter_var(
                    $validated['is_active'],
                    FILTER_VALIDATE_BOOLEAN
                )
            );
        }

        if (!empty($validated['vehicle_type'])) {
            $query->where(
                'vehicle_type',
                $validated['vehicle_type']
            );
        }

        $personnel = $query
            ->orderByDesc('is_active')
            ->orderBy('full_name')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب مندوبي التوصيل بنجاح.',
            'data' => [
                'items' => $personnel->items(),

                'pagination' => [
                    'current_page' => $personnel->currentPage(),
                    'last_page' => $personnel->lastPage(),
                    'per_page' => $personnel->perPage(),
                    'total' => $personnel->total(),
                ],

                'stats' => $stats,
            ],
        ]);
    }

    /**
     * إضافة مندوب توصيل جديد.
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = (int) $user->company_id;

        if (!$companyId) {
            abort(403, 'المستخدم غير مرتبط بشركة.');
        }

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'vehicle_type' => ['nullable', 'string', 'max:100'],
            'vehicle_plate' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $personnel = DeliveryPersonnel::query()->create([
            'company_id' => $companyId,
            'full_name' => trim($validated['full_name']),
            'phone' => $validated['phone'] ?? null,
            'vehicle_type' => $validated['vehicle_type'] ?? null,
            'vehicle_plate' => $validated['vehicle_plate'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تمت إضافة مندوب التوصيل بنجاح.',
            'data' => $personnel->loadCount('deliveries'),
        ], 201);
    }

    /**
     * عرض تفاصيل مندوب توصيل.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $personnel = $this->findCompanyPersonnel(
            $request,
            $id
        );

        $personnel->loadCount('deliveries');

        $personnel->load([
            'deliveries' => function ($query) {
                $query->with([
                    'order.customer',
                    'address',
                ])->orderByDesc('delivery_id')
                    ->limit(10);
            },
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات مندوب التوصيل بنجاح.',
            'data' => $personnel,
        ]);
    }

    /**
     * تعديل بيانات مندوب التوصيل.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $personnel = $this->findCompanyPersonnel(
            $request,
            $id
        );

        $validated = $request->validate([
            'full_name' => ['sometimes', 'required', 'string', 'max:150'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'vehicle_type' => ['sometimes', 'nullable', 'string', 'max:100'],
            'vehicle_plate' => ['sometimes', 'nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        DB::transaction(function () use (
            $personnel,
            $validated
        ) {
            $personnel = DeliveryPersonnel::query()
                ->where('delivery_person_id', $personnel->delivery_person_id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                array_key_exists('is_active', $validated)
                && !$validated['is_active']
            ) {
                $hasActiveDeliveries = $personnel->deliveries()
                    ->whereIn('status', [
                        'ASSIGNED',
                        'PICKED_UP',
                        'ON_THE_WAY',
                    ])
                    ->exists();

                if ($hasActiveDeliveries) {
                    throw ValidationException::withMessages([
                        'is_active' => 'لا يمكن تعطيل المندوب لوجود توصيلات قيد التنفيذ.',
                    ]);
                }
            }

            if (array_key_exists('full_name', $validated)) {
                $personnel->full_name = trim($validated['full_name']);
            }

            if (array_key_exists('phone', $validated)) {
                $personnel->phone = $validated['phone'];
            }

            if (array_key_exists('vehicle_type', $validated)) {
                $personnel->vehicle_type = $validated['vehicle_type'];
            }

            if (array_key_exists('vehicle_plate', $validated)) {
                $personnel->vehicle_plate = $validated['vehicle_plate'];
            }

            if (array_key_exists('is_active', $validated)) {
                $personnel->is_active = $validated['is_active'];
            }

            $personnel->save();
        });

        $personnel->refresh();
        $personnel->loadCount('deliveries');

        return response()->json([
            'status' => 'success',
            'message' => 'تم تحديث بيانات مندوب التوصيل بنجاح.',
            'data' => $personnel,
        ]);
    }

    /**
     * تعطيل مندوب التوصيل.
     *
     * لا نحذف السجل حتى تبقى بيانات التوصيلات السابقة محفوظة.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $personnel = $this->findCompanyPersonnel(
            $request,
            $id
        );

        DB::transaction(function () use ($personnel) {
            $personnel = DeliveryPersonnel::query()
                ->where('delivery_person_id', $personnel->delivery_person_id)
                ->lockForUpdate()
                ->firstOrFail();

            $hasActiveDeliveries = $personnel->deliveries()
                ->whereIn('status', [
                    'ASSIGNED',
                    'PICKED_UP',
                    'ON_THE_WAY',
                ])
                ->exists();

            if ($hasActiveDeliveries) {
                throw ValidationException::withMessages([
                    'delivery_person_id' => 'لا يمكن تعطيل المندوب لوجود توصيلات قيد التنفيذ.',
                ]);
            }

            $personnel->update([
                'is_active' => false,
            ]);
        });

        return response()->json([
            'status' => 'success',
            'message' => 'تم تعطيل مندوب التوصيل بنجاح.',
        ]);
    }

    /**
     * جلب مندوب تابع لشركة المستخدم فقط.
     */
    private function findCompanyPersonnel(
        Request $request,
        int $id
    ): DeliveryPersonnel {
        $user = $request->user();

        return DeliveryPersonnel::query()
            ->where('delivery_person_id', $id)
            ->where('company_id', $user->company_id)
            ->firstOrFail();
    }
}
