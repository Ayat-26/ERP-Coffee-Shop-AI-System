<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\LoginController;
use App\Http\Controllers\Api\V1\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Auth\PasswordController;
use App\Http\Controllers\Api\V1\Auth\PasswordResetController;
use App\Http\Controllers\Api\V1\Dashboard\DashboardController;
use App\Http\Controllers\Api\V1\Dashboard\DashboardStatisticsController;

/*
|--------------------------------------------------------------------------
| API Routes - Coffee ERP
|--------------------------------------------------------------------------
*/

// اختبار حالة API
Route::get('/health', function () {
    return response()->json([
        'status'  => 'success',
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