<?php

namespace App\Http\Controllers\Api\V1\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerAddress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CustomerAddressController extends Controller
{
    /**
     * عرض عناوين عميل محدد.
     */
    public function index(int $customerId): JsonResponse
    {
        $customer = $this->findCustomer($customerId);

        $addresses = $customer->addresses()
            ->orderByDesc('is_default')
            ->orderBy('address_id')
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'تم جلب عناوين العميل بنجاح.',
            'data' => $addresses,
        ]);
    }

    /**
     * إضافة عنوان جديد للعميل.
     */
    public function store(Request $request, int $customerId): JsonResponse
    {
        $customer = $this->findCustomer($customerId);

        $validated = $request->validate([
            'label' => ['nullable', 'string', 'max:80'],
            'address_text' => ['required', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:100'],
            'landmark' => ['nullable', 'string', 'max:255'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $address = DB::transaction(function () use ($customer, $validated) {
            $isDefault = (bool) ($validated['is_default'] ?? false);

            if ($isDefault) {
                $customer->addresses()->update([
                    'is_default' => false,
                ]);
            }

            return $customer->addresses()->create([
                'label' => $validated['label'] ?? null,
                'address_text' => $validated['address_text'],
                'city' => $validated['city'] ?? null,
                'landmark' => $validated['landmark'] ?? null,
                'is_default' => $isDefault,
            ]);
        });

        return response()->json([
            'status' => true,
            'message' => 'تمت إضافة عنوان العميل بنجاح.',
            'data' => $address->fresh(),
        ], 201);
    }

    /**
     * عرض عنوان محدد.
     */
    public function show(int $customerId, int $addressId): JsonResponse
    {
        $address = $this->findAddress($customerId, $addressId);

        return response()->json([
            'status' => true,
            'message' => 'تم جلب العنوان بنجاح.',
            'data' => $address,
        ]);
    }

    /**
     * تحديث عنوان العميل.
     */
    public function update(
        Request $request,
        int $customerId,
        int $addressId
    ): JsonResponse {
        $customer = $this->findCustomer($customerId);
        $address = $this->findAddress($customerId, $addressId);

        $validated = $request->validate([
            'label' => ['sometimes', 'nullable', 'string', 'max:80'],
            'address_text' => ['sometimes', 'required', 'string', 'max:500'],
            'city' => ['sometimes', 'nullable', 'string', 'max:100'],
            'landmark' => ['sometimes', 'nullable', 'string', 'max:255'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        DB::transaction(function () use ($customer, $address, $validated) {
            if (
                array_key_exists('is_default', $validated)
                && $validated['is_default']
            ) {
                $customer->addresses()
                    ->where('address_id', '!=', $address->address_id)
                    ->update(['is_default' => false]);
            }

            $address->update($validated);
        });

        return response()->json([
            'status' => true,
            'message' => 'تم تحديث عنوان العميل بنجاح.',
            'data' => $address->fresh(),
        ]);
    }

    /**
     * حذف عنوان العميل.
     */
    public function destroy(
        int $customerId,
        int $addressId
    ): JsonResponse {
        $address = $this->findAddress($customerId, $addressId);

        $address->delete();

        return response()->json([
            'status' => true,
            'message' => 'تم حذف عنوان العميل بنجاح.',
            'data' => null,
        ]);
    }

    /**
     * جلب العميل ضمن شركة المستخدم الحالي.
     */
    private function findCustomer(int $customerId): Customer
    {
        $companyId = auth()->user()->company_id;

        return Customer::query()
            ->where('company_id', $companyId)
            ->findOrFail($customerId);
    }

    /**
     * جلب عنوان تابع للعميل المحدد.
     */
    private function findAddress(
        int $customerId,
        int $addressId
    ): CustomerAddress {
        $customer = $this->findCustomer($customerId);

        return $customer->addresses()
            ->where('address_id', $addressId)
            ->firstOrFail();
    }
}
