
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\LoginController;
use App\Http\Controllers\Api\V1\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Auth\PasswordController;
use App\Http\Controllers\Api\V1\Auth\PasswordResetController;

use App\Http\Controllers\Api\V1\Dashboard\DashboardController;
use App\Http\Controllers\Api\V1\Dashboard\DashboardStatisticsController;

use App\Http\Controllers\Api\V1\Product\ProductCategoryController;
use App\Http\Controllers\Api\V1\Product\ProductController;
use App\Http\Controllers\Api\V1\Product\ProductAddonController;
use App\Http\Controllers\Api\V1\Product\ProductModifierController;
use App\Http\Controllers\Api\V1\Product\ProductVariantController;
use App\Http\Controllers\Api\V1\Product\ProductPriceController;

use App\Http\Controllers\Api\V1\Inventory\IngredientController;

use App\Http\Controllers\Api\V1\Recipe\RecipeController;
use App\Http\Controllers\Api\V1\Recipe\ProductionController;

use App\Http\Controllers\Api\V1\Inventory\UnitOfMeasureController;

use App\Http\Controllers\Api\V1\Recipe\ProductionWorkOrderController;
use App\Http\Controllers\Api\V1\Branch\BranchController;
use App\Http\Controllers\Api\V1\Inventory\WarehouseController;

use App\Http\Controllers\Api\V1\POS\PosTerminalController;

use App\Http\Controllers\Api\V1\POS\POSSessionController;
use App\Http\Controllers\Api\V1\POS\PosProductController;
use App\Http\Controllers\Api\V1\POS\PosOrderController;
use App\Http\Controllers\Api\V1\POS\PosPaymentController;
use App\Http\Controllers\Api\V1\POS\PosOrderStatusController;
use App\Http\Controllers\Api\V1\Product\PriceListController;
/*
|--------------------------------------------------------------------------
| API Routes - Coffee ERP
|--------------------------------------------------------------------------
*/

// =========================================================
// اختبار حالة API (Health Check)
// =========================================================
Route::get('/health', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'واجهة API تعمل بنجاح',
    ]);
});

// =========================================================
// مسارات المصادقة (Authentication)
// =========================================================
Route::prefix('v1/auth')->group(function () {

    // تسجيل الدخول
    Route::post('/login', [LoginController::class, 'login'])
        ->middleware('throttle:5,1');

    // استعادة كلمة المرور
    Route::post('/forgot-password', [
        PasswordResetController::class,
        'sendResetLink',
    ])->middleware('throttle:3,1');

    // تعيين كلمة المرور الجديدة
    Route::post('/reset-password', [
        PasswordResetController::class,
        'resetPassword',
    ])->middleware('throttle:5,1');

    // المسارات المحمية
    Route::middleware('auth:sanctum')->group(function () {

        // بيانات المستخدم الحالي
        Route::get('/me', [AuthController::class, 'me']);

        // تسجيل الخروج
        Route::post('/logout', [LogoutController::class, 'logout']);

        // تغيير كلمة المرور
        Route::put('/password', [PasswordController::class, 'update']);

    });

});

// =========================================================
// مسارات لوحة التحكم (Dashboard) - محمية
// =========================================================
Route::prefix('v1/dashboard')
    ->middleware('auth:sanctum')
    ->group(function () {

        // الإحصائيات الرئيسية
        Route::get('/statistics', [
            DashboardStatisticsController::class,
            'index',
        ]);

        // بيانات الرسم البياني (مبيعات آخر 7 أيام)
        Route::get('/sales-chart', [
            DashboardStatisticsController::class,
            'salesChart',
        ]);

        // أفضل 5 منتجات مبيعاً
        Route::get('/top-products', [
            DashboardStatisticsController::class,
            'topProducts',
        ]);

        // آخر الطلبات
        Route::get('/recent-orders', [
            DashboardController::class,
            'recentOrders',
        ]);

        // آخر النشاطات
        Route::get('/recent-activity', [
            DashboardController::class,
            'recentActivity',
        ]);

    });

// =========================================================
// مسارات تصنيفات المنتجات (Product Categories) - محمية
// =========================================================
Route::prefix('v1/product-categories')
    ->middleware('auth:sanctum')
    ->group(function () {

        // قائمة التصنيفات والإحصائيات
        Route::get('/', [
            ProductCategoryController::class,
            'index',
        ]);

        // التصنيفات الرئيسية لاختيار التصنيف الأب
        Route::get('/parents', [
            ProductCategoryController::class,
            'parents',
        ]);

        // إنشاء تصنيف
        Route::post('/', [
            ProductCategoryController::class,
            'store',
        ]);

        // عرض تصنيف
        Route::get('/{id}', [
            ProductCategoryController::class,
            'show',
        ])->whereNumber('id');

        // تعديل تصنيف
        Route::put('/{id}', [
            ProductCategoryController::class,
            'update',
        ])->whereNumber('id');

        // حذف تصنيف
        Route::delete('/{id}', [
            ProductCategoryController::class,
            'destroy',
        ])->whereNumber('id');

    });

// =========================================================
// مسارات المنتجات (Products) - محمية
// =========================================================
Route::prefix('v1/products')
    ->middleware('auth:sanctum')
    ->group(function () {

        // تصنيفات الشركة لاستخدامها في نموذج المنتج
        Route::get('/categories', [
            ProductController::class,
            'categories',
        ]);

        // قائمة المنتجات والإحصائيات
        Route::get('/', [
            ProductController::class,
            'index',
        ]);

        // إنشاء منتج
        Route::post('/', [
            ProductController::class,
            'store',
        ]);

        // عرض منتج
        Route::get('/{id}', [
            ProductController::class,
            'show',
        ])->whereNumber('id');

        // تعديل منتج
        Route::put('/{id}', [
            ProductController::class,
            'update',
        ])->whereNumber('id');

        // حذف منتج
        Route::delete('/{id}', [
            ProductController::class,
            'destroy',
        ])->whereNumber('id');

    });

// =========================================================
// متغيرات المنتجات (Product Variants) - محمية
// =========================================================
Route::prefix('v1/products/{productId}/variants')
    ->middleware('auth:sanctum')
    ->whereNumber('productId')
    ->group(function () {

        Route::get('/', [
            ProductVariantController::class,
            'index',
        ]);

        Route::post('/', [
            ProductVariantController::class,
            'store',
        ]);

        Route::get('/{variantId}', [
            ProductVariantController::class,
            'show',
        ])->whereNumber('variantId');

        Route::put('/{variantId}', [
            ProductVariantController::class,
            'update',
        ])->whereNumber('variantId');

        Route::delete('/{variantId}', [
            ProductVariantController::class,
            'destroy',
        ])->whereNumber('variantId');

    });

// =========================================================
// إضافات المنتجات (Product Addons) - محمية
// =========================================================
Route::prefix('v1/product-addons')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            ProductAddonController::class,
            'index',
        ]);

        Route::post('/', [
            ProductAddonController::class,
            'store',
        ]);

        Route::get('/{id}', [
            ProductAddonController::class,
            'show',
        ])->whereNumber('id');

        Route::put('/{id}', [
            ProductAddonController::class,
            'update',
        ])->whereNumber('id');

        Route::delete('/{id}', [
            ProductAddonController::class,
            'destroy',
        ])->whereNumber('id');

    });

// =========================================================
// ربط إضافات المنتجات وفك ارتباطها - محمية
// =========================================================
Route::prefix('v1/products/{productId}/addons')
    ->middleware('auth:sanctum')
    ->whereNumber('productId')
    ->group(function () {

        // جلب إضافات المنتج المرتبطة به
        Route::get('/', [
            ProductAddonController::class,
            'productAddons',
        ]);

        // ربط إضافات بالمنتج
        Route::post('/', [
            ProductAddonController::class,
            'attachToProduct',
        ]);

        // فك ارتباط إضافة بالمنتج
        Route::delete('/{addonId}', [
            ProductAddonController::class,
            'detachFromProduct',
        ])->whereNumber('addonId');

    });

// =========================================================
// معدّلات المنتجات (Product Modifiers) - محمية
// =========================================================
Route::prefix('v1/product-modifiers')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            ProductModifierController::class,
            'index',
        ]);

        Route::post('/', [
            ProductModifierController::class,
            'store',
        ]);

        Route::get('/{id}', [
            ProductModifierController::class,
            'show',
        ])->whereNumber('id');

        Route::put('/{id}', [
            ProductModifierController::class,
            'update',
        ])->whereNumber('id');

        Route::delete('/{id}', [
            ProductModifierController::class,
            'destroy',
        ])->whereNumber('id');

    });

// =========================================================
// خيارات المعدّلات - محمية
// =========================================================
Route::prefix('v1/product-modifiers/{modifierId}/options')
    ->middleware('auth:sanctum')
    ->whereNumber('modifierId')
    ->group(function () {

        Route::post('/', [
            ProductModifierController::class,
            'storeOption',
        ]);

        Route::put('/{optionId}', [
            ProductModifierController::class,
            'updateOption',
        ])->whereNumber('optionId');

        Route::delete('/{optionId}', [
            ProductModifierController::class,
            'destroyOption',
        ])->whereNumber('optionId');

    });

// =========================================================
// ربط معدّلات المنتجات وفك ارتباطها - محمية
// =========================================================
Route::prefix('v1/products/{productId}/modifiers')
    ->middleware('auth:sanctum')
    ->whereNumber('productId')
    ->group(function () {

        // جلب معدّلات المنتج المرتبطة به
        Route::get('/', [
            ProductModifierController::class,
            'productModifiers',
        ]);

        // ربط معدّلات بالمنتج
        Route::post('/', [
            ProductModifierController::class,
            'attachToProduct',
        ]);

        // فك ارتباط معدّل بالمنتج
        Route::delete('/{modifierId}', [
            ProductModifierController::class,
            'detachFromProduct',
        ])->whereNumber('modifierId');

    });

// =========================================================
// أسعار المنتجات (Product Prices) - محمية
// =========================================================
Route::prefix('v1/product-prices')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            ProductPriceController::class,
            'index',
        ]);

        Route::post('/', [
            ProductPriceController::class,
            'store',
        ]);

        Route::get('/{id}', [
            ProductPriceController::class,
            'show',
        ])->whereNumber('id');

        Route::put('/{id}', [
            ProductPriceController::class,
            'update',
        ])->whereNumber('id');

        Route::delete('/{id}', [
            ProductPriceController::class,
            'destroy',
        ])->whereNumber('id');

        

    });
    Route::prefix('v1/price-lists')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            PriceListController::class,
            'index',
        ]);

    });

// =========================================================
// المكونات (Ingredients) - محمية
// =========================================================
Route::prefix('v1/ingredients')
    ->middleware('auth:sanctum')
    ->group(function () {

        // قائمة المكونات والإحصائيات
        Route::get('/', [
            IngredientController::class,
            'index',
        ]);

        // إنشاء مكون
        Route::post('/', [
            IngredientController::class,
            'store',
        ]);

        // عرض مكون
        Route::get('/{id}', [
            IngredientController::class,
            'show',
        ])->whereNumber('id');

        // تعديل مكون
        Route::put('/{id}', [
            IngredientController::class,
            'update',
        ])->whereNumber('id');

        // حذف مكون
        Route::delete('/{id}', [
            IngredientController::class,
            'destroy',
        ])->whereNumber('id');

    });


    // =========================================================
// وحدات القياس (Units Of Measure) - محمية
// =========================================================
Route::prefix('v1/units-of-measure')
    ->middleware('auth:sanctum')
    ->group(function () {

        // جلب وحدات القياس التابعة للشركة
        Route::get('/', [
            UnitOfMeasureController::class,
            'index',
        ]);

    });

// =========================================================
// الوصفات (Recipes) - محمية
// =========================================================
Route::prefix('v1/recipes')
    ->middleware('auth:sanctum')
    ->group(function () {

        // قائمة الوصفات والإحصائيات
        Route::get('/', [
            RecipeController::class,
            'index',
        ]);

        // إنشاء وصفة مع مكوناتها
        Route::post('/', [
            RecipeController::class,
            'store',
        ]);

        // عرض وصفة ومكوناتها
        Route::get('/{id}', [
            RecipeController::class,
            'show',
        ])->whereNumber('id');

        // تعديل وصفة ومكوناتها
        Route::put('/{id}', [
            RecipeController::class,
            'update',
        ])->whereNumber('id');

        // حذف وصفة
        Route::delete('/{id}', [
            RecipeController::class,
            'destroy',
        ])->whereNumber('id');

        // تفعيل وصفة
        Route::patch('/{id}/activate', [
            RecipeController::class,
            'activate',
        ])->whereNumber('id');

        // إيقاف وصفة
        Route::patch('/{id}/deactivate', [
            RecipeController::class,
            'deactivate',
        ])->whereNumber('id');

    });



// =========================================================
// الإنتاج (Production) - محمية
// =========================================================
Route::prefix('v1/production')
    ->middleware('auth:sanctum')
    ->group(function () {

        // معاينة احتياجات الإنتاج
        Route::post('/preview', [
            ProductionController::class,
            'preview',
        ]);

        // عرض أوامر الإنتاج
        Route::get('/work-orders', [
            ProductionWorkOrderController::class,
            'index',
        ]);

        // إنشاء أمر إنتاج جديد
        Route::post('/work-orders', [
            ProductionWorkOrderController::class,
            'store',
        ]);


Route::patch('/work-orders/{workOrder}/approve', [
    ProductionWorkOrderController::class,
    'approve',
]);

    });


// =========================================================
// الفروع المتاحة للمستخدم - محمية
// =========================================================
Route::prefix('v1/branches')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/available-for-transactions', [
            BranchController::class,
            'availableForTransactions',
        ]);
    });


// =========================================================
// المستودعات - محمية
// =========================================================
Route::prefix('v1/warehouses')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            WarehouseController::class,
            'index',
        ]);

        
    });

// =========================================================
// نقاط البيع (POS Terminals) - محمية
// =========================================================

Route::prefix('v1/pos/terminals')
    ->middleware('auth:sanctum')
    ->group(function () {

        // عرض جميع أجهزة نقاط البيع
        Route::get('/', [
            PosTerminalController::class,
            'index',
        ]);

        // إضافة جهاز جديد
        Route::post('/', [
            PosTerminalController::class,
            'store',
        ]);

        // جلب أدراج الصندوق حسب الفرع
        // يجب أن يسبق المسارات الديناميكية
        Route::get('/cash-registers', [
            PosTerminalController::class,
            'cashRegisters',
        ]);

        // عرض تفاصيل جهاز
        Route::get('/{terminalId}', [
            PosTerminalController::class,
            'show',
        ])->whereNumber('terminalId');

        // تعديل بيانات جهاز
        Route::put('/{terminalId}', [
            PosTerminalController::class,
            'update',
        ])->whereNumber('terminalId');

        // تفعيل أو تعطيل جهاز
        Route::patch('/{terminalId}/toggle-status', [
            PosTerminalController::class,
            'toggleStatus',
        ])->whereNumber('terminalId');

        // حذف جهاز
        Route::delete('/{terminalId}', [
            PosTerminalController::class,
            'destroy',
        ])->whereNumber('terminalId');
    });




// =========================================================
// جلسات نقاط البيع (POS Sessions) - محمية
// =========================================================
Route::prefix('v1/pos/sessions')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            POSSessionController::class,
            'index',
        ]);

        Route::post('/', [
            POSSessionController::class,
            'store',
        ]);

        Route::patch('/{sessionId}/close', [
            POSSessionController::class,
            'close',
        ])->whereNumber('sessionId');

    });


// =========================================================
// منتجات نقطة البيع (POS Products) - محمية
// =========================================================
Route::prefix('v1/pos/products')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            PosProductController::class,
            'index',
        ]);

    });


// =========================================================
// طلبات نقطة البيع (POS Orders) - محمية
// =========================================================
Route::prefix('v1/pos/orders')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            PosOrderController::class,
            'index',
        ]);

        Route::post('/', [
            PosOrderController::class,
            'store',
        ]);

        Route::get('/{orderId}', [
            PosOrderController::class,
            'show',
        ])->whereNumber('orderId');
                // تغيير حالة طلب نقطة البيع
        Route::patch('/{orderId}/status', [
            PosOrderStatusController::class,
            'update',
        ])->whereNumber('orderId');

    });


    Route::prefix('v1/pos/orders')->middleware('auth:sanctum')->group(function () {
    Route::get('/', [PosOrderController::class, 'index']);
    Route::post('/', [PosOrderController::class, 'store']);

    Route::post('/{orderId}/payments', [
        PosPaymentController::class,
        'store'
    ])->whereNumber('orderId');

    Route::get('/{orderId}', [PosOrderController::class, 'show'])
        ->whereNumber('orderId');
});