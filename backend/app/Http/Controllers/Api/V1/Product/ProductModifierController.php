<?php

namespace App\Http\Controllers\Api\V1\Product;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductModifier;
use App\Models\ProductModifierOption;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductModifierController extends Controller
{
    private const MODIFIER_TYPES = [
        'OPTION',
        'ADDON',
        'SIZE',
        'MILK',
        'SUGAR',
    ];

    /**
     * عرض معدّلات الشركة.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $query = ProductModifier::query()
            ->where('company_id', $companyId)
            ->withCount(['options', 'products']);

        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where('modifier_name', 'like', "%{$search}%");
        }

        if ($request->filled('modifier_type')) {
            $query->where(
                'modifier_type',
                $request->modifier_type
            );
        }

        if ($request->filled('status')) {
            if ($request->status === 'active') {
                $query->where('is_active', true);
            } elseif ($request->status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        $modifiers = $query
            ->orderByDesc('modifier_id')
            ->paginate($request->integer('per_page', 10));

        $statsQuery = ProductModifier::where(
            'company_id',
            $companyId
        );

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب المعدّلات بنجاح.',
            'data' => [
                'items' => $modifiers->items(),
                'pagination' => [
                    'current_page' => $modifiers->currentPage(),
                    'last_page' => $modifiers->lastPage(),
                    'per_page' => $modifiers->perPage(),
                    'total' => $modifiers->total(),
                ],
                'stats' => [
                    'total' => (clone $statsQuery)->count(),
                    'active' => (clone $statsQuery)
                        ->where('is_active', true)->count(),
                    'inactive' => (clone $statsQuery)
                        ->where('is_active', false)->count(),
                    'required' => (clone $statsQuery)
                        ->where('is_required', true)->count(),
                ],
            ],
        ]);
    }

    /**
     * إنشاء معدّل.
     */
    public function store(Request $request): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $validated = $request->validate([
            'modifier_name' => ['required', 'string'],
            'modifier_type' => [
                'sometimes',
                'required',
                Rule::in(self::MODIFIER_TYPES),
            ],
            'is_required' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'options' => ['sometimes', 'array'],
            'options.*.option_name' => [
                'required',
                'string',
            ],
            'options.*.price_delta' => [
                'sometimes',
                'numeric',
            ],
            'options.*.is_default' => [
                'sometimes',
                'boolean',
            ],
        ]);

        $name = trim($validated['modifier_name']);

        $this->validateUniqueName($name, $companyId);

        $options = $validated['options'] ?? [];

        $this->validateOptions($options);

        try {
            $modifier = DB::transaction(function () use (
                $companyId,
                $validated,
                $name,
                $options
            ) {
                $modifier = ProductModifier::create([
                    'company_id' => $companyId,
                    'modifier_name' => $name,
                    'modifier_type' => $validated['modifier_type']
                        ?? 'OPTION',
                    'is_required' => $validated['is_required'] ?? false,
                    'is_active' => $validated['is_active'] ?? true,
                ]);

                if (!empty($options)) {
                    $modifier->options()->createMany(
                        $this->prepareOptions($options)
                    );
                }

                return $modifier->load('options');
            });

            return response()->json([
                'status' => 'success',
                'message' => 'تم إنشاء المعدّل بنجاح.',
                'data' => $modifier,
            ], 201);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر إنشاء المعدّل بسبب تعارض مع بيانات موجودة.',
            ], 409);
        }
    }

    /**
     * عرض معدّل مع خياراته.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $modifier = $this->findModifier(
            $id,
            $request->user()->company_id
        );

        $modifier->load('options');
        $modifier->loadCount('products');

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات المعدّل.',
            'data' => $modifier,
        ]);
    }

    /**
     * تحديث بيانات المعدّل.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $companyId = $request->user()->company_id;

        $modifier = $this->findModifier($id, $companyId);

        $validated = $request->validate([
            'modifier_name' => ['sometimes', 'required', 'string'],
            'modifier_type' => [
                'sometimes',
                'required',
                Rule::in(self::MODIFIER_TYPES),
            ],
            'is_required' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('modifier_name', $validated)) {
            $validated['modifier_name'] = trim(
                $validated['modifier_name']
            );

            $this->validateUniqueName(
                $validated['modifier_name'],
                $companyId,
                $id
            );
        }

        try {
            $modifier->update($validated);
            $modifier->load('options');

            return response()->json([
                'status' => 'success',
                'message' => 'تم تحديث المعدّل بنجاح.',
                'data' => $modifier,
            ]);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر تحديث المعدّل.',
            ], 409);
        }
    }

    /**
     * حذف معدّل.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $modifier = $this->findModifier(
            $id,
            $request->user()->company_id
        );

        try {
            $modifier->delete();

            return response()->json([
                'status' => 'success',
                'message' => 'تم حذف المعدّل بنجاح.',
            ]);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' =>
                    'تعذر حذف المعدّل بسبب ارتباطه ببيانات أخرى.',
            ], 409);
        }
    }

    /**
     * إضافة خيار إلى معدّل.
     */
    public function storeOption(
        Request $request,
        int $modifierId
    ): JsonResponse {
        $modifier = $this->findModifier(
            $modifierId,
            $request->user()->company_id
        );

        $validated = $request->validate([
            'option_name' => ['required', 'string'],
            'price_delta' => ['sometimes', 'numeric'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $name = trim($validated['option_name']);

        $this->validateUniqueOptionName($modifierId, $name);

        try {
            $option = $modifier->options()->create([
                'option_name' => $name,
                'price_delta' => $validated['price_delta'] ?? 0,
                'is_default' => $validated['is_default'] ?? false,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'تمت إضافة الخيار بنجاح.',
                'data' => $option,
            ], 201);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر إضافة الخيار.',
            ], 409);
        }
    }

    /**
     * تحديث خيار.
     */
    public function updateOption(
        Request $request,
        int $modifierId,
        int $optionId
    ): JsonResponse {
        $modifier = $this->findModifier(
            $modifierId,
            $request->user()->company_id
        );

        $option = $modifier->options()
            ->where('option_id', $optionId)
            ->firstOrFail();

        $validated = $request->validate([
            'option_name' => ['sometimes', 'required', 'string'],
            'price_delta' => ['sometimes', 'numeric'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('option_name', $validated)) {
            $validated['option_name'] = trim(
                $validated['option_name']
            );

            $this->validateUniqueOptionName(
                $modifierId,
                $validated['option_name'],
                $optionId
            );
        }

        try {
            $option->update($validated);

            return response()->json([
                'status' => 'success',
                'message' => 'تم تحديث الخيار بنجاح.',
                'data' => $option->fresh(),
            ]);
        } catch (QueryException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => 'تعذر تحديث الخيار.',
            ], 409);
        }
    }

    /**
     * حذف خيار.
     */
    public function destroyOption(
        Request $request,
        int $modifierId,
        int $optionId
    ): JsonResponse {
        $modifier = $this->findModifier(
            $modifierId,
            $request->user()->company_id
        );

        $option = $modifier->options()
            ->where('option_id', $optionId)
            ->firstOrFail();

        $option->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'تم حذف الخيار بنجاح.',
        ]);
    }

    /**
     * ربط معدّل أو عدة معدّلات بمنتج.
     */
    public function attachToProduct(
        Request $request,
        int $productId
    ): JsonResponse {
        $companyId = $request->user()->company_id;

        $product = $this->findProduct($productId, $companyId);

        $validated = $request->validate([
            'modifier_ids' => ['required', 'array', 'min:1'],
            'modifier_ids.*' => ['required', 'integer', 'distinct'],
        ]);

        $modifiers = ProductModifier::query()
            ->where('company_id', $companyId)
            ->whereIn('modifier_id', $validated['modifier_ids'])
            ->get();

        if ($modifiers->count() !== count($validated['modifier_ids'])) {
            throw ValidationException::withMessages([
                'modifier_ids' =>
                    'تحتوي القائمة على معدّل غير موجود أو لا يتبع شركتك.',
            ]);
        }

        DB::transaction(function () use ($product, $modifiers) {
            $product->modifiers()->syncWithoutDetaching(
                $modifiers->modelKeys()
            );
        });

        return response()->json([
            'status' => 'success',
            'message' => 'تم ربط المعدّلات بالمنتج بنجاح.',
            'data' => $product->modifiers()
                ->with('options')
                ->orderBy('modifier_name')
                ->get(),
        ]);
    }

    /**
     * فك ارتباط معدّل بمنتج.
     */
    public function detachFromProduct(
        Request $request,
        int $productId,
        int $modifierId
    ): JsonResponse {
        $companyId = $request->user()->company_id;

        $product = $this->findProduct($productId, $companyId);

        $modifier = $this->findModifier($modifierId, $companyId);

        $product->modifiers()->detach($modifier->modifier_id);

        return response()->json([
            'status' => 'success',
            'message' => 'تم فك ارتباط المعدّل بالمنتج.',
        ]);
    }

    private function validateUniqueName(
        string $name,
        int $companyId,
        ?int $ignoreId = null
    ): void {
        $query = ProductModifier::query()
            ->where('company_id', $companyId)
            ->where('modifier_name', $name);

        if ($ignoreId !== null) {
            $query->where('modifier_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'modifier_name' => 'اسم المعدّل مستخدم بالفعل.',
            ]);
        }
    }

    private function validateUniqueOptionName(
        int $modifierId,
        string $name,
        ?int $ignoreId = null
    ): void {
        $query = ProductModifierOption::query()
            ->where('modifier_id', $modifierId)
            ->where('option_name', $name);

        if ($ignoreId !== null) {
            $query->where('option_id', '!=', $ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'option_name' => 'اسم الخيار مستخدم بالفعل لهذا المعدّل.',
            ]);
        }
    }

    private function validateOptions(array $options): void
    {
        $names = [];

        foreach ($options as $index => $option) {
            $name = trim($option['option_name']);

            if (in_array($name, $names, true)) {
                throw ValidationException::withMessages([
                    "options.{$index}.option_name" =>
                        'لا يمكن تكرار اسم الخيار داخل المعدّل.',
                ]);
            }

            $names[] = $name;
        }
    }

    private function prepareOptions(array $options): array
    {
        return array_map(function ($option) {
            return [
                'option_name' => trim($option['option_name']),
                'price_delta' => $option['price_delta'] ?? 0,
                'is_default' => $option['is_default'] ?? false,
            ];
        }, $options);
    }

    private function findModifier(
        int $id,
        int $companyId
    ): ProductModifier {
        return ProductModifier::query()
            ->where('company_id', $companyId)
            ->findOrFail($id);
    }

    private function findProduct(
        int $id,
        int $companyId
    ): Product {
        return Product::query()
            ->where('company_id', $companyId)
            ->findOrFail($id);
    }
}
