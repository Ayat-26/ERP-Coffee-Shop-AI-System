<?php

namespace App\Http\Controllers\Api\V1\Recipe;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\ProductionWorkOrder;
use App\Models\Recipe;
use App\Models\Warehouse;
use App\Services\Product\DocumentNumberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class ProductionWorkOrderController extends Controller
{
    /**
     * إنشاء أمر إنتاج جديد بحالة مسودة.
     * لا يتم خصم المخزون في هذه المرحلة.
     */


/**
 * عرض أوامر الإنتاج الخاصة بالشركة والفروع المسموح للمستخدم بالاطلاع عليها.
 */
public function index(Request $request): JsonResponse
{
    $user = $request->user();
    $companyId = (int) $user->company_id;

    if (!$companyId) {
        throw ValidationException::withMessages([
            'company' => 'المستخدم غير مرتبط بشركة.',
        ]);
    }

    // الفروع التي يملك المستخدم صلاحية الاطلاع أو تنفيذ العمليات فيها.
    $accessibleBranchIds = DB::table('user_branch_access')
        ->where('user_id', $user->user_id)
        ->where(function ($query) {
            $query->where('can_view', true)
                ->orWhere('can_transact', true);
        })
        ->pluck('branch_id');

    $workOrders = ProductionWorkOrder::query()
        ->where('company_id', $companyId)
        ->whereIn('branch_id', $accessibleBranchIds)
       ->with([
    'company',
    'branch',
    'recipe.variant.product',
    'sourceWarehouse',
    'outputWarehouse',
    'creator',
    'approver',
    'consumptions.ingredient.stockUnit',
])
        ->orderByDesc('work_order_id')
        ->paginate(15);

    return response()->json([
        'message' => 'تم جلب أوامر الإنتاج بنجاح.',
        'data' => $workOrders,
    ]);
}


/**
 * اعتماد أمر إنتاج بحالة مسودة.
 */
public function approve(
    Request $request,
    int $workOrderId
): JsonResponse {
    $user = $request->user();
    $companyId = (int) $user->company_id;
    $userId = (int) $user->user_id;

    if (!$companyId) {
        throw ValidationException::withMessages([
            'company' => 'المستخدم غير مرتبط بشركة.',
        ]);
    }

    $workOrder = DB::transaction(function () use (
        $workOrderId,
        $companyId,
        $userId
    ) {
        $order = ProductionWorkOrder::query()
            ->where('work_order_id', $workOrderId)
            ->where('company_id', $companyId)
            ->lockForUpdate()
            ->first();

        if (!$order) {
            throw ValidationException::withMessages([
                'work_order' => 'أمر الإنتاج غير موجود.',
            ]);
        }

        $hasAccess = DB::table('user_branch_access')
            ->where('user_id', $userId)
            ->where('branch_id', $order->branch_id)
            ->where('can_transact', true)
            ->exists();

        if (!$hasAccess) {
            throw ValidationException::withMessages([
                'branch' => 'ليس لديك صلاحية اعتماد أوامر الإنتاج في هذا الفرع.',
            ]);
        }

        if ($order->status !== 'DRAFT') {
            throw ValidationException::withMessages([
                'status' => 'لا يمكن اعتماد أمر الإنتاج إلا إذا كان بحالة مسودة.',
            ]);
        }

        $order->status = 'APPROVED';
        $order->approved_by = $userId;
        $order->save();

        return $order;
    });

    $workOrder->load([
        'branch',
        'recipe.variant.product',
        'sourceWarehouse',
        'outputWarehouse',
        'creator',
        'approver',
    ]);

    return response()->json([
        'message' => 'تم اعتماد أمر الإنتاج بنجاح.',
        'data' => $workOrder,
    ]);
}


    public function store(
        Request $request,
        DocumentNumberService $numberService
    ): JsonResponse {
        $validated = $request->validate([
            'branch_id' => [
                'required',
                'integer',
                'exists:pgsql.branches,branch_id',
            ],

            'recipe_id' => [
                'required',
                'integer',
                'exists:pgsql.recipes,recipe_id',
            ],

            'planned_quantity' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
            'actual_quantity' => [
    'required',
    'numeric',
    'min:0',
    'decimal:0,4',
],

            'source_warehouse_id' => [
                'required',
                'integer',
                'exists:pgsql.warehouses,warehouse_id',
            ],

            'output_warehouse_id' => [
                'required',
                'integer',
                'exists:pgsql.warehouses,warehouse_id',
            ],

          'planned_start' => ['required', 'date'],
        ]);

        $user = $request->user();
        $companyId = (int) $user->company_id;

        if (!$companyId) {
            throw ValidationException::withMessages([
                'company' => 'المستخدم غير مرتبط بشركة.',
            ]);
        }

        $workOrder = DB::transaction(function () use (
            $validated,
            $user,
            $companyId,
            $numberService
        ) {
            // التحقق من الفرع والشركة.
         $branch = Branch::query()
    ->where('branch_id', $validated['branch_id'])
    ->where('company_id', $companyId)
    ->where('is_active', true)
    ->first();

            if (!$branch) {
                throw ValidationException::withMessages([
                    'branch_id' => 'الفرع غير موجود أو غير نشط ضمن شركتك.',
                ]);
            }

            // التحقق من صلاحية المستخدم لتنفيذ العمليات في الفرع.
            $hasTransactionAccess = DB::table('user_branch_access')
                ->where('user_id', $user->user_id)
                ->where('branch_id', $branch->branch_id)
                ->where('can_transact', true)
                ->exists();

            if (!$hasTransactionAccess) {
                throw ValidationException::withMessages([
                    'branch_id' => 'لا تملك صلاحية تنفيذ العمليات في هذا الفرع.',
                ]);
            }

            // جلب الوصفة والتحقق من ملكيتها للشركة.
            $recipe = Recipe::query()
                ->with([
                    'variant.product',
                    'ingredients.ingredient',
                ])
                ->where('recipe_id', $validated['recipe_id'])
                ->first();

            if (
                !$recipe ||
                !$recipe->variant ||
                !$recipe->variant->product ||
                (int) $recipe->variant->product->company_id !== $companyId
            ) {
                throw ValidationException::withMessages([
                    'recipe_id' => 'الوصفة غير موجودة ضمن شركتك.',
                ]);
            }

            // التحقق من تفعيل الوصفة والمنتج والمتغير.
            if (
                !$recipe->is_active ||
                !$recipe->variant->is_active ||
                !$recipe->variant->product->is_active
            ) {
                throw ValidationException::withMessages([
                    'recipe_id' => 'الوصفة أو المنتج أو المتغير غير نشط.',
                ]);
            }

            // التحقق من صلاحية الوصفة حسب تاريخ الشركة.
            $timezone = DB::table('companies')
                ->where('company_id', $companyId)
                ->value('timezone_name');

            if (!$timezone) {
                throw new RuntimeException(
                    'لم يتم تحديد المنطقة الزمنية للشركة.'
                );
            }

            $today = now($timezone)->toDateString();

            if (
                ($recipe->effective_from &&
                    $recipe->effective_from->toDateString() > $today) ||
                ($recipe->effective_to &&
                    $recipe->effective_to->toDateString() < $today)
            ) {
                throw ValidationException::withMessages([
                    'recipe_id' => 'الوصفة خارج فترة صلاحيتها.',
                ]);
            }

            if ((float) $recipe->output_quantity <= 0) {
                throw ValidationException::withMessages([
                    'recipe_id' => 'كمية إنتاج الوصفة غير صحيحة.',
                ]);
            }

            if ($recipe->ingredients->isEmpty()) {
                throw ValidationException::withMessages([
                    'recipe_id' => 'لا تحتوي الوصفة على مكونات.',
                ]);
            }

            // التحقق من المستودعين.
            $sourceWarehouse = Warehouse::query()
                ->where('warehouse_id', $validated['source_warehouse_id'])
                ->where('company_id', $companyId)
                ->where('branch_id', $branch->branch_id)
                ->where('is_active', true)
                ->first();

            if (!$sourceWarehouse) {
                throw ValidationException::withMessages([
                    'source_warehouse_id' =>
                        'مستودع المواد الخام غير نشط أو لا يتبع الفرع والشركة.',
                ]);
            }

            $outputWarehouse = Warehouse::query()
                ->where('warehouse_id', $validated['output_warehouse_id'])
                ->where('company_id', $companyId)
                ->where('branch_id', $branch->branch_id)
                ->where('is_active', true)
                ->first();

            if (!$outputWarehouse) {
                throw ValidationException::withMessages([
                    'output_warehouse_id' =>
                        'مستودع المنتجات النهائية غير نشط أو لا يتبع الفرع والشركة.',
                ]);
            }

            // التحقق من المواد الخام ووحدات القياس.
            foreach ($recipe->ingredients as $recipeIngredient) {
                $ingredient = $recipeIngredient->ingredient;

                if (
                    !$ingredient ||
                    (int) $ingredient->company_id !== $companyId ||
                    !$ingredient->is_active
                ) {
                    throw ValidationException::withMessages([
                        'recipe_id' =>
                            'تحتوي الوصفة على مادة خام غير نشطة أو لا تتبع شركتك.',
                    ]);
                }

                // لا ننفذ تحويل وحدات ضمن هذه المرحلة.
                // يجب أن تتطابق وحدة الوصفة مع وحدة تخزين المادة.
                if (
                    (int) $recipeIngredient->uom_id !==
                    (int) $ingredient->stock_uom_id
                ) {
                    throw ValidationException::withMessages([
                        'recipe_id' =>
                            'توجد مادة خام وحدتها في الوصفة مختلفة عن وحدة تخزينها. '
                            . 'يجب إعداد تحويل وحدات صالح قبل إنشاء أمر الإنتاج.',
                    ]);
                }
            }

            // حساب رقم أمر الإنتاج بعد نجاح جميع التحققات.
            $workOrderNo = $numberService->generate(
                companyId: $companyId,
                documentType: 'PRODUCTION_WORK_ORDER',
                prefix: 'WO'
            );

            // إنشاء أمر الإنتاج.
            $workOrder = ProductionWorkOrder::create([
                'company_id' => $companyId,
                'branch_id' => $branch->branch_id,
                'work_order_no' => $workOrderNo,
                'recipe_id' => $recipe->recipe_id,
                'planned_quantity' => $validated['planned_quantity'],
                'actual_quantity' => $validated['actual_quantity'],
                'source_warehouse_id' => $sourceWarehouse->warehouse_id,
                'output_warehouse_id' => $outputWarehouse->warehouse_id,
                'status' => 'DRAFT',
                'planned_start' => $validated['planned_start'],
                'created_by' => $user->user_id,
            ]);

// حساب الاحتياجات المخططة وتسجيلها.
$factor = (float) $validated['planned_quantity']
    / (float) $recipe->output_quantity;

foreach ($recipe->ingredients as $recipeIngredient) {
    $quantityRequired = round(
        (float) $recipeIngredient->quantity_required * $factor,
        4
    );

    $wastagePercent = (float) (
        $recipeIngredient->wastage_percent ?? 0
    );

    $wastageQuantity = round(
        $quantityRequired * $wastagePercent / 100,
        4
    );

    $totalQuantity = round(
        $quantityRequired + $wastageQuantity,
        4
    );

    $workOrder->consumptions()->create([
        'ingredient_id' => $recipeIngredient->ingredient_id,
        'quantity_planned' => $totalQuantity,
        'quantity_actual' => 0,
    ]);
}
            return $workOrder;
        });

        $workOrder->load([
            'company',
            'branch',
            'recipe.variant.product',
            'sourceWarehouse',
            'outputWarehouse',
            'creator',
            'consumptions.ingredient.stockUnit',
        ]);

        return response()->json([
            'message' => 'تم إنشاء أمر الإنتاج كمسودة بنجاح.',
            'data' => $workOrder,
        ], 201);
    }
}
