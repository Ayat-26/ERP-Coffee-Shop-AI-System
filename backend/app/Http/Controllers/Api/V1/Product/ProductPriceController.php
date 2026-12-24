<?php

namespace App\Http\Controllers\Api\V1\Product;

use App\Http\Controllers\Controller;
use App\Models\PriceList;
use App\Models\ProductPrice;
use App\Models\ProductVariant;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ProductPriceController extends Controller
{
    /**
     * عرض أسعار الشركة.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'price_list_id' => ['nullable', 'integer'],
            'variant_id' => ['nullable', 'integer'],
            'search' => ['nullable', 'string'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = ProductPrice::query()
            ->whereHas('priceList', function ($q) use ($companyId) {
                $q->where('company_id', $companyId);
            })
            ->whereHas('variant.product', function ($q) use ($companyId) {
                $q->where('company_id', $companyId);
            })
            ->with([
                'priceList:price_list_id,price_list_name,currency_code',
                'variant:variant_id,product_id,variant_name,sku,barcode',
                'variant.product:product_id,product_name,product_code',
            ]);

        if (!empty($validated['price_list_id'])) {
            $this->findPriceList(
                (int) $validated['price_list_id'],
                $companyId
            );

            $query->where(
                'price_list_id',
                $validated['price_list_id']
            );
        }

        if (!empty($validated['variant_id'])) {
            $this->findVariant(
                (int) $validated['variant_id'],
                $companyId
            );

            $query->where(
                'variant_id',
                $validated['variant_id']
            );
        }

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->whereHas('variant.product', function ($q) use ($search) {
                $q->where(function ($nested) use ($search) {
                    $nested->where(
                        'product_name',
                        'like',
                        "%{$search}%"
                    )->orWhere(
                        'product_code',
                        'like',
                        "%{$search}%"
                    );
                });
            });
        }

        $prices = $query
            ->orderByDesc('product_price_id')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب أسعار المنتجات بنجاح.',
            'data' => [
                'items' => $prices->items(),
                'pagination' => [
                    'current_page' => $prices->currentPage(),
                    'last_page' => $prices->lastPage(),
                    'per_page' => $prices->perPage(),
                    'total' => $prices->total(),
                ],
            ],
        ]);
    }

    /**
     * إضافة سعر لمتغير داخل قائمة أسعار.
     */
    public function store(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'price_list_id' => ['required', 'integer'],
            'variant_id' => ['required', 'integer'],
            'unit_price' => ['required', 'numeric', 'min:0'],
        ]);

        $priceList = $this->findPriceList(
            (int) $validated['price_list_id'],
            $companyId
        );

        $variant = $this->findVariant(
            (int) $validated['variant_id'],
            $companyId
        );

        $this->validateUniquePrice(
            $priceList->price_list_id,
            $variant->variant_id
        );

        try {
            $price = ProductPrice::create([
                'price_list_id' => $priceList->price_list_id,
                'variant_id' => $variant->variant_id,
                'unit_price' => $validated['unit_price'],
            ]);

            $price->load([
                'priceList:price_list_id,price_list_name,currency_code',
                'variant:variant_id,product_id,variant_name,sku',
                'variant.product:product_id,product_name,product_code',
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'تمت إضافة سعر المنتج بنجاح.',
                'data' => $price,
            ], 201);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذرت إضافة السعر بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * عرض سعر محدد.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $price = $this->findPrice(
            $id,
            $request->user()->company_id
        );

        $price->load([
            'priceList:price_list_id,price_list_name,currency_code',
            'variant:variant_id,product_id,variant_name,sku,barcode',
            'variant.product:product_id,product_name,product_code',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات السعر.',
            'data' => $price,
        ]);
    }

    /**
     * تحديث سعر.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $price = $this->findPrice($id, $companyId);

        $validated = $request->validate([
            'price_list_id' => ['sometimes', 'required', 'integer'],
            'variant_id' => ['sometimes', 'required', 'integer'],
            'unit_price' => ['sometimes', 'required', 'numeric', 'min:0'],
        ]);

        $priceListId = isset($validated['price_list_id'])
            ? (int) $validated['price_list_id']
            : (int) $price->price_list_id;

        $variantId = isset($validated['variant_id'])
            ? (int) $validated['variant_id']
            : (int) $price->variant_id;

        $this->findPriceList($priceListId, $companyId);
        $this->findVariant($variantId, $companyId);

        $this->validateUniquePrice(
            $priceListId,
            $variantId,
            $id
        );

        $data = [];

        if (array_key_exists('price_list_id', $validated)) {
            $data['price_list_id'] = $priceListId;
        }

        if (array_key_exists('variant_id', $validated)) {
            $data['variant_id'] = $variantId;
        }

        if (array_key_exists('unit_price', $validated)) {
            $data['unit_price'] = $validated['unit_price'];
        }

        try {
            $price->update($data);

            $price->load([
                'priceList:price_list_id,price_list_name,currency_code',
                'variant:variant_id,product_id,variant_name,sku',
                'variant.product:product_id,product_name,product_code',
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'تم تحديث سعر المنتج بنجاح.',
                'data' => $price,
            ]);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر تحديث السعر بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * حذف سعر.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $price = $this->findPrice(
            $id,
            $request->user()->company_id
        );

        try {
            $price->delete();

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف السعر بنجاح.',
            ]);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر حذف السعر بسبب ارتباطه ببيانات أخرى.',
            ], 409);
        }
    }

    /**
     * التحقق من ملكية قائمة الأسعار للشركة.
     */
    private function findPriceList(
        int $id,
        int $companyId
    ): PriceList {
        return PriceList::query()
            ->where('company_id', $companyId)
            ->findOrFail($id);
    }

    /**
     * التحقق من أن المتغير تابع لمنتج الشركة.
     */
    private function findVariant(
        int $id,
        int $companyId
    ): ProductVariant {
        return ProductVariant::query()
            ->whereHas('product', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            })
            ->findOrFail($id);
    }

    /**
     * التحقق من عدم تكرار سعر المتغير داخل قائمة الأسعار.
     */
    private function validateUniquePrice(
        int $priceListId,
        int $variantId,
        ?int $ignoreId = null
    ): void {
        $query = ProductPrice::query()
            ->where('price_list_id', $priceListId)
            ->where('variant_id', $variantId);

        if ($ignoreId !== null) {
            $query->where('product_price_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'variant_id' =>
                    'يوجد سعر مسجل لهذا المتغير في قائمة الأسعار المحددة.',
            ]);
        }
    }

    /**
     * جلب سعر تابع للشركة الحالية.
     */
    private function findPrice(
        int $id,
        int $companyId
    ): ProductPrice {
        return ProductPrice::query()
            ->whereHas('priceList', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            })
            ->whereHas('variant.product', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            })
            ->findOrFail($id);
    }
}
