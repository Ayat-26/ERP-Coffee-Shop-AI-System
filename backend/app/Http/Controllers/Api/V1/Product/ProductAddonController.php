<?php

namespace App\Http\Controllers\Api\V1\Product;

use App\Http\Controllers\Controller;
use App\Models\Addon;
use App\Models\Product;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductAddonController extends Controller
{
    /**
     * عرض إضافات الشركة.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $query = Addon::query()
            ->where('company_id', $companyId)
            ->withCount('products');

        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where('addon_name', 'like', "%{$search}%");
        }

        if ($request->filled('status')) {
            if ($request->status === 'active') {
                $query->where('is_active', true);
            } elseif ($request->status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        $addons = $query
            ->orderByDesc('addon_id')
            ->paginate($request->integer('per_page', 10));

        $statsQuery = Addon::where('company_id', $companyId);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب الإضافات بنجاح.',
            'data' => [
                'items' => $addons->items(),
                'pagination' => [
                    'current_page' => $addons->currentPage(),
                    'last_page' => $addons->lastPage(),
                    'per_page' => $addons->perPage(),
                    'total' => $addons->total(),
                ],
                'stats' => [
                    'total' => (clone $statsQuery)->count(),
                    'active' => (clone $statsQuery)
                        ->where('is_active', true)
                        ->count(),
                    'inactive' => (clone $statsQuery)
                        ->where('is_active', false)
                        ->count(),
                ],
            ],
        ]);
    }

    /**
     * إنشاء إضافة جديدة.
     */
    public function store(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'addon_name' => [
                'required',
                'string',
                'max:255',
            ],
            'price' => [
                'required',
                'numeric',
                'min:0',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $name = trim($validated['addon_name']);

        $this->validateUniqueName($name, $companyId);

        try {
            $addon = Addon::create([
                'company_id' => $companyId,
                'addon_name' => $name,
                'price' => $validated['price'],
                'is_active' => $validated['is_active'] ?? true,
            ]);

            $addon->loadCount('products');

            return response()->json([
                'status' => 'success',
                'message' => 'تم إنشاء الإضافة بنجاح.',
                'data' => $addon,
            ], 201);

        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر إنشاء الإضافة بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * عرض بيانات إضافة محددة.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $addon = $this->findAddon(
            $id,
            $request->user()->company_id
        );

        $addon->loadCount('products');

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات الإضافة.',
            'data' => $addon,
        ]);
    }

    /**
     * تحديث بيانات إضافة.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $addon = $this->findAddon($id, $companyId);

        $validated = $request->validate([
            'addon_name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
            ],
            'price' => [
                'sometimes',
                'required',
                'numeric',
                'min:0',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        if (array_key_exists('addon_name', $validated)) {
            $name = trim($validated['addon_name']);

            $this->validateUniqueName(
                $name,
                $companyId,
                $id
            );

            $validated['addon_name'] = $name;
        }

        try {
            $addon->update($validated);

            $addon->loadCount('products');

            return response()->json([
                'status' => 'success',
                'message' => 'تم تحديث الإضافة بنجاح.',
                'data' => $addon,
            ]);

        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر تحديث الإضافة.',
            ], 409);
        }
    }

    /**
     * حذف إضافة.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $addon = $this->findAddon(
            $id,
            $request->user()->company_id
        );

        try {
            $addon->delete();

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف الإضافة بنجاح.',
            ]);

        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' =>
                    'لا يمكن حذف الإضافة لأنها مرتبطة بمنتجات. افصل ارتباطها أولًا.',
            ], 409);
        }
    }

    /**
     * عرض إضافات منتج.
     */
    public function productAddons(
        Request $request,
        int $productId
    ): JsonResponse {
        $product = $this->findProduct(
            $productId,
            $request->user()->company_id
        );

        $addons = $product->addons()
            ->withPivot('product_id', 'addon_id')
            ->orderBy('addon_name')
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب إضافات المنتج.',
            'data' => $addons,
        ]);
    }

    /**
     * ربط إضافة أو عدة إضافات بمنتج.
     */
    public function attachToProduct(
        Request $request,
        int $productId
    ): JsonResponse {
        $companyId = $request->user()->company_id;

        $product = $this->findProduct(
            $productId,
            $companyId
        );

        $validated = $request->validate([
            'addon_ids' => [
                'required',
                'array',
                'min:1',
            ],
            'addon_ids.*' => [
                'required',
                'integer',
                'distinct',
            ],
        ]);

        $addons = Addon::query()
            ->where('company_id', $companyId)
            ->whereIn('addon_id', $validated['addon_ids'])
            ->get();

        if ($addons->count() !== count($validated['addon_ids'])) {
            throw ValidationException::withMessages([
                'addon_ids' =>
                    'تحتوي القائمة على إضافة غير موجودة أو لا تتبع شركتك.',
            ]);
        }

        DB::transaction(function () use ($product, $addons) {
            $product->addons()->syncWithoutDetaching(
                $addons->modelKeys()
            );
        });

        $result = $product->addons()
            ->orderBy('addon_name')
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'تم ربط الإضافات بالمنتج بنجاح.',
            'data' => $result,
        ]);
    }

    /**
     * فك ارتباط إضافة بمنتج.
     */
    public function detachFromProduct(
        Request $request,
        int $productId,
        int $addonId
    ): JsonResponse {
        $companyId = $request->user()->company_id;

        $product = $this->findProduct(
            $productId,
            $companyId
        );

        $addon = $this->findAddon(
            $addonId,
            $companyId
        );

        $product->addons()->detach($addon->addon_id);

        return response()->json([
            'status' => 'success',
            'message' => 'تم فك ارتباط الإضافة بالمنتج.',
        ]);
    }

    /**
     * التحقق من عدم تكرار اسم الإضافة داخل الشركة.
     */
    private function validateUniqueName(
        string $name,
        int $companyId,
        ?int $ignoreId = null
    ): void {
        $query = Addon::query()
            ->where('company_id', $companyId)
            ->where('addon_name', $name);

        if ($ignoreId !== null) {
            $query->where('addon_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'addon_name' => 'اسم الإضافة مستخدم بالفعل.',
            ]);
        }
    }

    /**
     * جلب إضافة تابعة للشركة الحالية.
     */
    private function findAddon(
        int $id,
        int $companyId
    ): Addon {
        return Addon::query()
            ->where('company_id', $companyId)
            ->findOrFail($id);
    }

    /**
     * جلب منتج تابع للشركة الحالية.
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
