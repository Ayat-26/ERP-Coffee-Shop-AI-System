<?php

namespace App\Http\Controllers\Api\V1\Product;

use App\Http\Controllers\Controller;
use App\Models\ProductCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductCategoryController extends Controller
{
    /**
     * عرض تصنيفات الشركة مع البحث والتصفية والإحصائيات.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $query = ProductCategory::query()
            ->where('company_id', $companyId)
            ->withCount('children')
            ->with('parent:category_id,category_name');

        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where('category_name', 'like', "%{$search}%");
        }

        if ($request->filled('status')) {
            if ($request->status === 'active') {
                $query->where('is_active', true);
            } elseif ($request->status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        if ($request->filled('parent')) {
            if ($request->parent === 'main') {
                $query->whereNull('parent_category_id');
            } elseif ($request->parent === 'sub') {
                $query->whereNotNull('parent_category_id');
            }
        }

        $categories = $query
            ->orderBy('category_id', 'desc')
            ->paginate($request->integer('per_page', 10));

        $statsQuery = ProductCategory::where(
            'company_id',
            $companyId
        );

        $stats = [
            'total' => (clone $statsQuery)->count(),
            'active' => (clone $statsQuery)
                ->where('is_active', true)
                ->count(),
            'inactive' => (clone $statsQuery)
                ->where('is_active', false)
                ->count(),
            'main' => (clone $statsQuery)
                ->whereNull('parent_category_id')
                ->count(),
            'sub' => (clone $statsQuery)
                ->whereNotNull('parent_category_id')
                ->count(),
        ];

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب تصنيفات المنتجات بنجاح.',
            'data' => [
                'items' => $categories->items(),
                'pagination' => [
                    'current_page' => $categories->currentPage(),
                    'last_page' => $categories->lastPage(),
                    'per_page' => $categories->perPage(),
                    'total' => $categories->total(),
                ],
                'stats' => $stats,
            ],
        ]);
    }

    /**
     * إنشاء تصنيف جديد.
     */
    public function store(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'category_name' => [
                'required',
                'string',
                'max:150',
            ],
            'parent_category_id' => [
                'nullable',
                'integer',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $this->validateParent(
            $validated['parent_category_id'] ?? null,
            $companyId
        );

        $this->validateUniqueName(
            $validated['category_name'],
            $companyId,
            $validated['parent_category_id'] ?? null
        );

        $category = ProductCategory::create([
            'company_id' => $companyId,
            'category_name' => trim($validated['category_name']),
            'parent_category_id' =>
                $validated['parent_category_id'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $category->load('parent:category_id,category_name');
        $category->loadCount('children');

        return response()->json([
            'status' => 'success',
            'message' => 'تم إنشاء التصنيف بنجاح.',
            'data' => $category,
        ], 201);
    }

    /**
     * عرض تصنيف محدد.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $category = $this->findCategory(
            $id,
            $request->user()->company_id
        );

        $category->load('parent:category_id,category_name');
        $category->loadCount('children');

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات التصنيف.',
            'data' => $category,
        ]);
    }

    /**
     * تحديث بيانات التصنيف.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $category = $this->findCategory($id, $companyId);

        $validated = $request->validate([
            'category_name' => [
                'sometimes',
                'required',
                'string',
                'max:150',
            ],
            'parent_category_id' => [
                'sometimes',
                'nullable',
                'integer',
            ],
            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $parentId = array_key_exists(
            'parent_category_id',
            $validated
        )
            ? $validated['parent_category_id']
            : $category->parent_category_id;

        $this->validateParent($parentId, $companyId);

        if ($parentId !== null && (int) $parentId === $id) {
            throw ValidationException::withMessages([
                'parent_category_id' =>
                    'لا يمكن اختيار التصنيف نفسه كتصنيف أب.',
            ]);
        }

        if ($parentId !== null && $this->isDescendant(
            (int) $parentId,
            $id,
            $companyId
        )) {
            throw ValidationException::withMessages([
                'parent_category_id' =>
                    'لا يمكن نقل التصنيف إلى أحد تصنيفاته الفرعية.',
            ]);
        }

        $name = $validated['category_name']
            ?? $category->category_name;

        $this->validateUniqueName(
            $name,
            $companyId,
            $parentId,
            $id
        );

        $category->update([
            'category_name' => trim($name),
            'parent_category_id' => $parentId,
            'is_active' => $validated['is_active']
                ?? $category->is_active,
        ]);

        $category->load('parent:category_id,category_name');
        $category->loadCount('children');

        return response()->json([
            'status' => 'success',
            'message' => 'تم تحديث التصنيف بنجاح.',
            'data' => $category,
        ]);
    }

    /**
     * حذف تصنيف.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $category = $this->findCategory(
            $id,
            $request->user()->company_id
        );

        if ($category->children()->exists()) {
            return response()->json([
                'status' => 'error',
                'message' =>
                    'لا يمكن حذف تصنيف يحتوي على تصنيفات فرعية.',
            ], 409);
        }

        try {
            $category->delete();
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' =>
                    'لا يمكن حذف التصنيف لأنه مرتبط ببيانات أخرى. يمكنك تعطيله بدلًا من حذفه.',
            ], 409);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'تم حذف التصنيف بنجاح.',
        ]);
    }

    /**
     * جلب تصنيفات الشركة لاستخدامها في اختيار التصنيف الأب.
     */
    public function parents(Request $request): JsonResponse
    {
        $categories = ProductCategory::query()
            ->where('company_id', $request->user()->company_id)
            ->whereNull('parent_category_id')
            ->orderBy('category_name')
            ->get([
                'category_id',
                'category_name',
                'is_active',
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب التصنيفات الرئيسية.',
            'data' => $categories,
        ]);
    }

    /**
     * التأكد من أن التصنيف الأب تابع للشركة نفسها.
     */
    private function validateParent(
        ?int $parentId,
        int $companyId
    ): void {
        if ($parentId === null) {
            return;
        }

        $exists = ProductCategory::query()
            ->where('category_id', $parentId)
            ->where('company_id', $companyId)
            ->exists();

        if (!$exists) {
            throw ValidationException::withMessages([
                'parent_category_id' =>
                    'التصنيف الأب المحدد غير موجود.',
            ]);
        }
    }

    /**
     * التحقق من عدم تكرار اسم التصنيف تحت التصنيف الأب نفسه.
     */
    private function validateUniqueName(
        string $name,
        int $companyId,
        ?int $parentId,
        ?int $ignoreId = null
    ): void {
        $query = ProductCategory::query()
            ->where('company_id', $companyId)
            ->where('category_name', trim($name));

        if ($parentId === null) {
            $query->whereNull('parent_category_id');
        } else {
            $query->where('parent_category_id', $parentId);
        }

        if ($ignoreId !== null) {
            $query->where('category_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'category_name' =>
                    'يوجد تصنيف بهذا الاسم تحت التصنيف الأب نفسه.',
            ]);
        }
    }

    /**
     * منع إنشاء دورة في شجرة التصنيفات.
     */
    private function isDescendant(
        int $candidateId,
        int $categoryId,
        int $companyId
    ): bool {
        $children = ProductCategory::query()
            ->where('company_id', $companyId)
            ->where('parent_category_id', $categoryId)
            ->pluck('category_id');

        foreach ($children as $childId) {
            if ((int) $childId === $candidateId) {
                return true;
            }

            if ($this->isDescendant(
                $candidateId,
                (int) $childId,
                $companyId
            )) {
                return true;
            }
        }

        return false;
    }

    /**
     * جلب تصنيف تابع للشركة الحالية فقط.
     */
    private function findCategory(
        int $id,
        int $companyId
    ): ProductCategory {
        return ProductCategory::query()
            ->where('company_id', $companyId)
            ->findOrFail($id);
    }
}
