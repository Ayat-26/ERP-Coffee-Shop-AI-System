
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
use App\Http\Controllers\Api\V1\POS\PaymentController;
use App\Http\Controllers\Api\V1\Workforce\WorkShiftController;
use App\Http\Controllers\Api\V1\POS\CafeTableController;
use App\Http\Controllers\Api\V1\Reservation\ReservationController;
use App\Http\Controllers\Api\V1\Delivery\DeliveryController;
use App\Http\Controllers\Api\V1\Delivery\DeliveryPersonnelController;
use App\Http\Controllers\Api\V1\Customer\CustomerController;
use App\Http\Controllers\Api\V1\Customer\CustomerAddressController;
use App\Http\Controllers\Api\V1\Customer\CustomerFeedbackController;
use App\Http\Controllers\Api\V1\Sales\InvoiceController;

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

        // عرض قائمة الطلبات
        Route::get('/', [
            PosOrderController::class,
            'index',
        ]);

        // إنشاء طلب جديد
        Route::post('/', [
            PosOrderController::class,
            'store',
        ]);

        // عرض تفاصيل الطلب
        Route::get('/{orderId}', [
            PosOrderController::class,
            'show',
        ])->whereNumber('orderId');

        // تغيير حالة الطلب
        Route::patch('/{orderId}/status', [
            PosOrderStatusController::class,
            'update',
        ])->whereNumber('orderId');

        // تسجيل دفعة للطلب
        Route::post('/{orderId}/payments', [
            PosPaymentController::class,
            'store',
        ])->whereNumber('orderId');

    });




// =========================================================
// المدفوعات (Payments) - محمية
// =========================================================

Route::prefix('v1/payments')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            PaymentController::class,
            'index',
        ]);

        Route::get('/{paymentId}', [
            PaymentController::class,
            'show',
        ])->whereNumber('paymentId');

    });


    // =========================================================
// قوالب الورديات (Work Shifts) - محمية
// =========================================================
Route::prefix('v1/work-shifts')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            WorkShiftController::class,
            'index',
        ]);

        Route::post('/', [
            WorkShiftController::class,
            'store',
        ]);

        Route::get('/{id}', [
            WorkShiftController::class,
            'show',
        ])->whereNumber('id');

        Route::put('/{id}', [
            WorkShiftController::class,
            'update',
        ])->whereNumber('id');

        Route::patch('/{id}/toggle-status', [
            WorkShiftController::class,
            'toggleStatus',
        ])->whereNumber('id');

        Route::delete('/{id}', [
            WorkShiftController::class,
            'destroy',
        ])->whereNumber('id');
    });


    // =========================================================
// طاولات المقهى (Cafe Tables) - محمية
// =========================================================
Route::prefix('v1/cafe-tables')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            CafeTableController::class,
            'index',
        ]);

        Route::post('/', [
            CafeTableController::class,
            'store',
        ]);

        Route::get('/{id}', [
            CafeTableController::class,
            'show',
        ])->whereNumber('id');

        Route::put('/{id}', [
            CafeTableController::class,
            'update',
        ])->whereNumber('id');

        Route::delete('/{id}', [
            CafeTableController::class,
            'destroy',
        ])->whereNumber('id');
    });

    // =========================================================
// الحجوزات (Reservations) - محمية
// =========================================================

Route::prefix('v1/reservations')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [
            ReservationController::class,
            'index',
        ]);

        Route::post('/', [
            ReservationController::class,
            'store',
        ]);
        Route::get('/customers', [
    ReservationController::class,
    'customers',
]);

        Route::get('/{id}', [
            ReservationController::class,
            'show',
        ])->whereNumber('id');

        Route::put('/{id}', [
            ReservationController::class,
            'update',
        ])->whereNumber('id');

        Route::delete('/{id}', [
            ReservationController::class,
            'destroy',
        ])->whereNumber('id');
    });


    // =========================================================
// مسارات التوصيل (Deliveries) - محمية
// =========================================================

Route::prefix('v1/deliveries')
    ->middleware('auth:sanctum')
    ->group(function () {

        // عرض التوصيلات والإحصائيات
        Route::get('/', [DeliveryController::class, 'index']);

        // طلبات التوصيل المتاحة
        Route::get('/available-orders', [
            DeliveryController::class,
            'availableOrders',
        ]);

        // مندوبي التوصيل النشطين
        Route::get('/personnel', [
            DeliveryController::class,
            'personnel',
        ]);

        // عناوين العميل
        Route::get('/addresses', [
            DeliveryController::class,
            'addresses',
        ]);

        // إنشاء عملية توصيل
        Route::post('/', [
            DeliveryController::class,
            'store',
        ]);

        // تفاصيل عملية توصيل
        Route::get('/{id}', [
            DeliveryController::class,
            'show',
        ])->whereNumber('id');

        // تعديل بيانات التوصيل والحالة
        Route::put('/{id}', [
            DeliveryController::class,
            'update',
        ])->whereNumber('id');
    });


// =========================================================
// مسارات مندوبي التوصيل (Delivery Personnel) - محمية
// =========================================================

Route::prefix('v1/delivery-personnel')
    ->middleware('auth:sanctum')
    ->group(function () {

        // عرض المندوبين والإحصائيات
        Route::get('/', [
            DeliveryPersonnelController::class,
            'index',
        ]);

        // إضافة مندوب
        Route::post('/', [
            DeliveryPersonnelController::class,
            'store',
        ]);

        // تفاصيل مندوب
        Route::get('/{id}', [
            DeliveryPersonnelController::class,
            'show',
        ])->whereNumber('id');

        // تعديل بيانات مندوب
        Route::put('/{id}', [
            DeliveryPersonnelController::class,
            'update',
        ])->whereNumber('id');

        // تعطيل مندوب
        Route::delete('/{id}', [
            DeliveryPersonnelController::class,
            'destroy',
        ])->whereNumber('id');
    });

    // =========================================================
// العملاء وعناوينهم وآراؤهم (Customers) - محمية
// =========================================================

Route::prefix('v1/customers')
    ->middleware('auth:sanctum')
    ->group(function () {

        // العملاء
        Route::get('/', [CustomerController::class, 'index']);
        Route::post('/', [CustomerController::class, 'store']);

        Route::get('/{customerId}', [
            CustomerController::class,
            'show',
        ])->whereNumber('customerId');

        Route::put('/{customerId}', [
            CustomerController::class,
            'update',
        ])->whereNumber('customerId');

        Route::delete('/{customerId}', [
            CustomerController::class,
            'destroy',
        ])->whereNumber('customerId');

        // عناوين العميل
        Route::get('/{customerId}/addresses', [
            CustomerAddressController::class,
            'index',
        ])->whereNumber('customerId');

        Route::post('/{customerId}/addresses', [
            CustomerAddressController::class,
            'store',
        ])->whereNumber('customerId');

        Route::get('/{customerId}/addresses/{addressId}', [
            CustomerAddressController::class,
            'show',
        ])->whereNumber(['customerId', 'addressId']);

        Route::put('/{customerId}/addresses/{addressId}', [
            CustomerAddressController::class,
            'update',
        ])->whereNumber(['customerId', 'addressId']);

        Route::delete('/{customerId}/addresses/{addressId}', [
            CustomerAddressController::class,
            'destroy',
        ])->whereNumber(['customerId', 'addressId']);

    });

// =========================================================
// آراء العملاء (Customer Feedback) - محمية
// =========================================================

Route::prefix('v1/customer-feedback')
    ->middleware('auth:sanctum')
    ->group(function () {

        Route::get('/', [CustomerFeedbackController::class, 'index']);
        Route::post('/', [CustomerFeedbackController::class, 'store']);

        Route::get('/{feedbackId}', [
            CustomerFeedbackController::class,
            'show',
        ])->whereNumber('feedbackId');

        Route::put('/{feedbackId}', [
            CustomerFeedbackController::class,
            'update',
        ])->whereNumber('feedbackId');

        Route::delete('/{feedbackId}', [
            CustomerFeedbackController::class,
            'destroy',
        ])->whereNumber('feedbackId');

    });

    // =========================================================
// الفواتير (Invoices) - محمية
// =========================================================

Route::prefix('v1/invoices')
    ->middleware('auth:sanctum')
    ->group(function () {

        // قائمة الفواتير والإحصائيات
        Route::get('/', [
            InvoiceController::class,
            'index',
        ]);

        Route::post('/{invoiceId}/cancel', [
    InvoiceController::class,
    'cancel',
]);
        // الطلبات المتاحة لإنشاء الفواتير
Route::get('/available-orders', [
    InvoiceController::class,
    'availableOrders',
]);

Route::get('/{invoiceId}/pdf', [InvoiceController::class, 'pdf']);

Route::get('/by-order/{orderId}', [
    InvoiceController::class,
    'showByOrder',
]);

        // تفاصيل الفاتورة وبنودها
        Route::get('/{invoiceId}', [
            InvoiceController::class,
            'show',
        ])->whereNumber('invoiceId');

    });