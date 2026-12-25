<?php

namespace App\Http\Controllers\Api\V1\POS;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\PriceList;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PosProductController extends Controller
{
    /**
     * عرض منتجات الشركة وأسعارها في شاشة نقطة البيع.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'branch_id' => ['required', 'integer'],
            'category_id' => ['nullable', 'integer'],
            'search' => ['nullable', 'string', 'max:150'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        /*
         * التحقق من أن الفرع يتبع الشركة.
         */
        $branchExists = DB::table('erp.branches')
            ->where('branch_id', $validated['branch_id'])
            ->where('company_id', $user->company_id)
            ->exists();

        if (!$branchExists) {
            abort(404, 'الفرع غير موجود.');
        }

        /*
         * التحقق من صلاحية المستخدم لعرض بيانات الفرع.
         */
        $hasBranchAccess = DB::table('erp.user_branch_access')
            ->where('user_id', $user->user_id)
            ->where('branch_id', $validated['branch_id'])
            ->where(function ($query) {
                $query->where('can_view', true)
                    ->orWhere('can_transact', true);
            })
            ->exists();

        if (!$hasBranchAccess) {
            abort(403, 'ليس لديك صلاحية الوصول إلى منتجات هذا الفرع.');
        }

        /*
         * اختيار قائمة الأسعار الافتراضية النشطة والصالحـة حاليًا.
         * قائمة الأسعار مرتبطة بالشركة وليست بالفرع.
         */
        $today = now()->toDateString();

        $priceList = PriceList::query()
            ->where('company_id', $user->company_id)
            ->where('is_active', true)
            ->where('is_default', true)
            ->where(function ($query) use ($today) {
                $query->whereNull('valid_from')
                    ->orWhereDate('valid_from', '<=', $today);
            })
            ->where(function ($query) use ($today) {
                $query->whereNull('valid_to')
                    ->orWhereDate('valid_to', '>=', $today);
            })
            ->orderByRaw('valid_from DESC NULLS LAST')
            ->orderByDesc('price_list_id')
            ->first();

        /*
         * بناء استعلام المنتجات.
         */
        $query = Product::query()
            ->where('company_id', $user->company_id)
            ->where('is_active', true)
            ->with([
                'category',
                'variants' => function ($variantQuery) {
                    $variantQuery->where('is_active', true)
                        ->orderBy('variant_id');
                },
            ]);

        /*
         * التصفية حسب التصنيف.
         */
        if (!empty($validated['category_id'])) {
            $query->where('category_id', $validated['category_id']);
        }

        /*
         * البحث باسم المنتج أو رمزه أو SKU أو الباركود.
         */
        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($productQuery) use ($search) {
                $productQuery
                    ->where('product_name', 'ILIKE', "%{$search}%")
                    ->orWhere('product_code', 'ILIKE', "%{$search}%")
                    ->orWhereHas('variants', function ($variantQuery) use ($search) {
                        $variantQuery
                            ->where('is_active', true)
                            ->where(function ($variantSearch) use ($search) {
                                $variantSearch
                                    ->where('sku', 'ILIKE', "%{$search}%")
                                    ->orWhere('barcode', 'ILIKE', "%{$search}%")
                                    ->orWhere('variant_name', 'ILIKE', "%{$search}%");
                            });
                    });
            });
        }

        $products = $query
            ->orderBy('product_name')
            ->paginate($validated['per_page'] ?? 20);

        /*
         * جلب أسعار جميع المتغيرات في استعلام واحد.
         */
        $variantIds = $products->getCollection()
            ->flatMap(function ($product) {
                return $product->variants->pluck('variant_id');
            })
            ->unique()
            ->values();

        $prices = collect();

        if ($priceList && $variantIds->isNotEmpty()) {
            $prices = DB::table('erp.product_prices')
                ->where('price_list_id', $priceList->price_list_id)
                ->whereIn('variant_id', $variantIds)
                ->pluck('unit_price', 'variant_id');
        }

        /*
         * إرفاق السعر بكل متغير.
         */
        $products->getCollection()->transform(
            function ($product) use ($prices) {
                $product->variants->transform(
                    function ($variant) use ($prices) {
                        $variant->setAttribute(
                            'unit_price',
                            isset($prices[$variant->variant_id])
                                ? (float) $prices[$variant->variant_id]
                                : null
                        );

                        return $variant;
                    }
                );

                return $product;
            }
        );

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب منتجات نقطة البيع بنجاح.',
            'data' => [
                'price_list' => $priceList,
                'products' => $products,
            ],
        ]);
    }
}
