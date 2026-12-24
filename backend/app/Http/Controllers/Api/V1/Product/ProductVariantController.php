<?php

namespace App\Http\Controllers\Api\V1\Product;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ProductVariantController extends Controller
{
    /**
     * عرض متغيرات منتج محدد.
     */
    public function index(Request $request, int $productId): JsonResponse
    {
        $product = $this->findProduct(
            $productId,
            $request->user()->company_id
        );

        $query = $product->variants();

        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
                $q->where('variant_name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('barcode', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            if ($request->status === 'active') {
                $query->where('is_active', true);
            } elseif ($request->status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        $variants = $query
            ->orderByDesc('variant_id')
            ->paginate($request->integer('per_page', 10));

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب متغيرات المنتج بنجاح.',
            'data' => [
                'items' => $variants->items(),
                'pagination' => [
                    'current_page' => $variants->currentPage(),
                    'last_page' => $variants->lastPage(),
                    'per_page' => $variants->perPage(),
                    'total' => $variants->total(),
                ],
            ],
        ]);
    }

    /**
     * إنشاء متغير جديد.
     */
    public function store(Request $request, int $productId): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $product = $this->findProduct($productId, $companyId);

        $validated = $request->validate([
            'variant_name' => ['required', 'string'],
            'sku' => ['nullable', 'string'],
            'barcode' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $name = trim($validated['variant_name']);
        $sku = isset($validated['sku'])
            ? trim($validated['sku'])
            : null;
        $barcode = isset($validated['barcode'])
            ? trim($validated['barcode'])
            : null;

        $this->validateUniqueName($name, $productId);
        $this->validateUniqueIdentifiers($sku, $barcode);

        try {
            $variant = ProductVariant::create([
                'product_id' => $product->product_id,
                'variant_name' => $name,
                'sku' => $sku ?: null,
                'barcode' => $barcode ?: null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'تم إنشاء متغير المنتج بنجاح.',
                'data' => $variant,
            ], 201);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر إنشاء المتغير بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * عرض متغير محدد.
     */
    public function show(
        Request $request,
        int $productId,
        int $variantId
    ): JsonResponse {
        $variant = $this->findVariant(
            $variantId,
            $productId,
            $request->user()->company_id
        );

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات المتغير.',
            'data' => $variant,
        ]);
    }

    /**
     * تحديث متغير.
     */
    public function update(
        Request $request,
        int $productId,
        int $variantId
    ): JsonResponse {
        $companyId = $request->user()->company_id;

        $variant = $this->findVariant(
            $variantId,
            $productId,
            $companyId
        );

        $validated = $request->validate([
            'variant_name' => ['sometimes', 'required', 'string'],
            'sku' => ['sometimes', 'nullable', 'string'],
            'barcode' => ['sometimes', 'nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $name = array_key_exists('variant_name', $validated)
            ? trim($validated['variant_name'])
            : $variant->variant_name;

        $sku = array_key_exists('sku', $validated)
            ? (trim($validated['sku'] ?? '') ?: null)
            : $variant->sku;

        $barcode = array_key_exists('barcode', $validated)
            ? (trim($validated['barcode'] ?? '') ?: null)
            : $variant->barcode;

        $this->validateUniqueName(
            $name,
            $productId,
            $variantId
        );

        $this->validateUniqueIdentifiers(
            $sku,
            $barcode,
            $variantId
        );

        try {
            $data = [];

            if (array_key_exists('variant_name', $validated)) {
                $data['variant_name'] = $name;
            }

            if (array_key_exists('sku', $validated)) {
                $data['sku'] = $sku;
            }

            if (array_key_exists('barcode', $validated)) {
                $data['barcode'] = $barcode;
            }

            if (array_key_exists('is_active', $validated)) {
                $data['is_active'] = $validated['is_active'];
            }

            $variant->update($data);

            return response()->json([
                'status' => 'success',
                'message' => 'تم تحديث المتغير بنجاح.',
                'data' => $variant->fresh(),
            ]);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر تحديث المتغير بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * حذف متغير.
     */
    public function destroy(
        Request $request,
        int $productId,
        int $variantId
    ): JsonResponse {
        $variant = $this->findVariant(
            $variantId,
            $productId,
            $request->user()->company_id
        );

        try {
            $variant->delete();

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف المتغير بنجاح.',
            ]);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' =>
                    'لا يمكن حذف المتغير لأنه مرتبط بأسعار أو بيانات أخرى.',
            ], 409);
        }
    }

    private function validateUniqueName(
        string $name,
        int $productId,
        ?int $ignoreId = null
    ): void {
        $query = ProductVariant::query()
            ->where('product_id', $productId)
            ->where('variant_name', $name);

        if ($ignoreId !== null) {
            $query->where('variant_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'variant_name' => 'اسم المتغير مستخدم بالفعل لهذا المنتج.',
            ]);
        }
    }

    private function validateUniqueIdentifiers(
        ?string $sku,
        ?string $barcode,
        ?int $ignoreId = null
    ): void {
        if ($sku !== null) {
            $query = ProductVariant::where('sku', $sku);

            if ($ignoreId !== null) {
                $query->where('variant_id', '!=', $ignoreId);
            }

            if ($query->exists()) {
                throw ValidationException::withMessages([
                    'sku' => 'رمز SKU مستخدم بالفعل.',
                ]);
            }
        }

        if ($barcode !== null) {
            $query = ProductVariant::where('barcode', $barcode);

            if ($ignoreId !== null) {
                $query->where('variant_id', '!=', $ignoreId);
            }

            if ($query->exists()) {
                throw ValidationException::withMessages([
                    'barcode' => 'الباركود مستخدم بالفعل.',
                ]);
            }
        }
    }

    private function findProduct(
        int $productId,
        int $companyId
    ): Product {
        return Product::query()
            ->where('company_id', $companyId)
            ->findOrFail($productId);
    }

    private function findVariant(
        int $variantId,
        int $productId,
        int $companyId
    ): ProductVariant {
        $this->findProduct($productId, $companyId);

        return ProductVariant::query()
            ->where('product_id', $productId)
            ->findOrFail($variantId);
    }
}
