<?php

namespace App\Http\Controllers\Api\V1\Product;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    /**
     * أنواع المنتجات المسموح بها.
     */
    private const PRODUCT_KINDS = [
        'SELLABLE',
        'SEMI_FINISHED',
        'RAW_MATERIAL',
        'SERVICE',
    ];

    /**
     * عرض منتجات الشركة مع البحث والتصفية والإحصائيات.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $filters = $request->validate([
            'search' => ['nullable', 'string'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'product_kind' => [
                'nullable',
                Rule::in(self::PRODUCT_KINDS),
            ],
            'category' => ['nullable', 'integer'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Product::query()
            ->where('company_id', $companyId)
            ->with('category:category_id,category_name')
            ->withCount('variants');

        // البحث بالاسم أو رمز المنتج.
        if (!empty($filters['search'])) {
            $search = trim($filters['search']);

            $query->where(function ($q) use ($search) {
                $q->where('product_name', 'like', "%{$search}%")
                    ->orWhere('product_code', 'like', "%{$search}%");
            });
        }

        // التصفية حسب الحالة.
        if (($filters['status'] ?? null) === 'active') {
            $query->where('is_active', true);
        } elseif (($filters['status'] ?? null) === 'inactive') {
            $query->where('is_active', false);
        }

        // التصفية حسب نوع المنتج.
        if (!empty($filters['product_kind'])) {
            $query->where(
                'product_kind',
                $filters['product_kind']
            );
        }

        // التصفية حسب التصنيف.
        if (!empty($filters['category'])) {
            $query->where(
                'category_id',
                $filters['category']
            );
        }

        $products = $query
            ->orderByDesc('product_id')
            ->paginate($filters['per_page'] ?? 10);

        // إحصائيات منتجات الشركة دون التأثر بالفلاتر.
        $statsQuery = Product::query()
            ->where('company_id', $companyId);

        $stats = [
            'total' => (clone $statsQuery)->count(),

            'active' => (clone $statsQuery)
                ->where('is_active', true)
                ->count(),

            'inactive' => (clone $statsQuery)
                ->where('is_active', false)
                ->count(),

            'sellable' => (clone $statsQuery)
                ->where('product_kind', 'SELLABLE')
                ->count(),

            'semi_finished' => (clone $statsQuery)
                ->where('product_kind', 'SEMI_FINISHED')
                ->count(),

            'raw_material' => (clone $statsQuery)
                ->where('product_kind', 'RAW_MATERIAL')
                ->count(),

            'service' => (clone $statsQuery)
                ->where('product_kind', 'SERVICE')
                ->count(),
        ];

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب المنتجات بنجاح.',
            'data' => [
                'items' => $products->items(),

                'pagination' => [
                    'current_page' => $products->currentPage(),
                    'last_page' => $products->lastPage(),
                    'per_page' => $products->perPage(),
                    'total' => $products->total(),
                ],

                'stats' => $stats,
            ],
        ]);
    }

    /**
     * إنشاء منتج جديد.
     */
    public function store(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'category_id' => [
                'required',
                'integer',
            ],

            'product_code' => [
                'required',
                'string',
            ],

            'product_name' => [
                'required',
                'string',
            ],

            'description' => [
                'nullable',
                'string',
            ],
            'image' => [
    'nullable',
    'image',
    'mimes:jpg,jpeg,png,webp',
    'max:5120',
],

            'product_kind' => [
                'sometimes',
                'required',
                Rule::in(self::PRODUCT_KINDS),
            ],

            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $validated['product_code'] = trim(
            $validated['product_code']
        );

        $validated['product_name'] = trim(
            $validated['product_name']
        );

        if (isset($validated['description'])) {
            $validated['description'] = trim(
                $validated['description']
            );
        }

        // التأكد من أن التصنيف تابع للشركة الحالية.
        $this->validateCategory(
            (int) $validated['category_id'],
            $companyId
        );

        // منع تكرار رمز المنتج داخل الشركة.
        $this->validateUniqueCode(
            $validated['product_code'],
            $companyId
        );
        $imagePath = $request->hasFile('image')
    ? $request->file('image')->store('products', 'public')
    : null;

        try {
            $product = Product::create([
                'company_id' => $companyId,
                'category_id' => $validated['category_id'],
                'product_code' => $validated['product_code'],
                'product_name' => $validated['product_name'],
                'description' => $validated['description'] ?? null,
                'image' => $imagePath,
                'product_kind' => $validated['product_kind']
                    ?? 'SELLABLE',
                'is_active' => $validated['is_active'] ?? true,
            ]);

            $product->load(
                'category:category_id,category_name'
            );

            $product->loadCount('variants');

            return response()->json([
                'status' => 'success',
                'message' => 'تم إنشاء المنتج بنجاح.',
                'data' => $product,
            ], 201);

        } catch (QueryException $exception) {
            if ($imagePath) {
    Storage::disk('public')->delete($imagePath);
}
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر إنشاء المنتج بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * عرض منتج محدد.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $product = $this->findProduct(
            $id,
            $request->user()->company_id
        );

        $product->load([
            'category:category_id,category_name',
            'variants',
        ]);

        $product->loadCount('variants');

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات المنتج.',
            'data' => $product,
        ]);
    }

    /**
     * تحديث بيانات منتج.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $product = $this->findProduct($id, $companyId);

        $validated = $request->validate([
            'category_id' => [
                'sometimes',
                'required',
                'integer',
            ],

            'product_code' => [
                'sometimes',
                'required',
                'string',
            ],

            'product_name' => [
                'sometimes',
                'required',
                'string',
            ],

            'description' => [
                'sometimes',
                'nullable',
                'string',
            ],

            'product_kind' => [
                'sometimes',
                'required',
                Rule::in(self::PRODUCT_KINDS),
            ],

            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        // تحديد التصنيف الجديد أو الاحتفاظ بالحالي.
        $categoryId = array_key_exists('category_id', $validated)
            ? (int) $validated['category_id']
            : (int) $product->category_id;

        $this->validateCategory($categoryId, $companyId);

        // تحديد رمز المنتج الجديد أو الاحتفاظ بالحالي.
        $productCode = array_key_exists('product_code', $validated)
            ? trim($validated['product_code'])
            : $product->product_code;

        $this->validateUniqueCode(
            $productCode,
            $companyId,
            $id
        );

        $data = [];

        if (array_key_exists('category_id', $validated)) {
            $data['category_id'] = $categoryId;
        }

        if (array_key_exists('product_code', $validated)) {
            $data['product_code'] = $productCode;
        }

        if (array_key_exists('product_name', $validated)) {
            $data['product_name'] = trim(
                $validated['product_name']
            );
        }

        if (array_key_exists('description', $validated)) {
            $data['description'] = $validated['description'] !== null
                ? trim($validated['description'])
                : null;
        }

        if (array_key_exists('product_kind', $validated)) {
            $data['product_kind'] = $validated['product_kind'];
        }

        if (array_key_exists('is_active', $validated)) {
            $data['is_active'] = $validated['is_active'];
        }
        $oldImagePath = $product->image;
$newImagePath = null;

if ($request->hasFile('image')) {
    $newImagePath = $request->file('image')->store(
        'products',
        'public'
    );

    $data['image'] = $newImagePath;
}

        try {
            $product->update($data);

if ($newImagePath && $oldImagePath) {
    Storage::disk('public')->delete($oldImagePath);
}

            $product->load(
                'category:category_id,category_name'
            );

            $product->loadCount('variants');

            return response()->json([
                'status' => 'success',
                'message' => 'تم تحديث المنتج بنجاح.',
                'data' => $product,
            ]);

        } catch (QueryException $exception) {
            if ($newImagePath) {
    Storage::disk('public')->delete($newImagePath);
}
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر تحديث المنتج بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * حذف منتج.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $product = $this->findProduct(
            $id,
            $request->user()->company_id
        );

        try {
            $imagePath = $product->image;

$product->delete();

if ($imagePath) {
    Storage::disk('public')->delete($imagePath);
}

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف المنتج بنجاح.',
            ]);

        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' =>
                    'لا يمكن حذف المنتج لأنه مرتبط ببيانات أخرى. يمكنك تعطيله بدلًا من حذفه.',
            ], 409);
        }
    }

    /**
     * جلب تصنيفات الشركة لاستخدامها في نموذج المنتج.
     */
    public function categories(Request $request): JsonResponse
    {
        $categories = ProductCategory::query()
            ->where(
                'company_id',
                $request->user()->company_id
            )
            ->orderBy('category_name')
            ->get([
                'category_id',
                'category_name',
                'is_active',
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب تصنيفات المنتجات بنجاح.',
            'data' => $categories,
        ]);
    }

    /**
     * التأكد من أن التصنيف تابع للشركة الحالية.
     */
    private function validateCategory(
        int $categoryId,
        int $companyId
    ): void {
        $exists = ProductCategory::query()
            ->where('category_id', $categoryId)
            ->where('company_id', $companyId)
            ->exists();

        if (!$exists) {
            throw ValidationException::withMessages([
                'category_id' =>
                    'التصنيف المحدد غير موجود أو لا يتبع شركتك.',
            ]);
        }
    }

    /**
     * التحقق من عدم تكرار رمز المنتج داخل الشركة.
     */
    private function validateUniqueCode(
        string $code,
        int $companyId,
        ?int $ignoreId = null
    ): void {
        $query = Product::query()
            ->where('company_id', $companyId)
            ->where('product_code', trim($code));

        if ($ignoreId !== null) {
            $query->where('product_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'product_code' =>
                    'رمز المنتج مستخدم بالفعل لدى شركتك.',
            ]);
        }
    }

    /**
     * جلب منتج تابع للشركة الحالية فقط.
     */
    private function findProduct(
        int $id,
        int $companyId
    ): Product {
        return Product::query()
            ->where('company_id', $companyId)
            ->findOrFail($id);
    }
}
