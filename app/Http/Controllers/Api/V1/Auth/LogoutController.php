<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LogoutController extends Controller
{
    /**
     * تسجيل خروج المستخدم وإنهاء الجلسة الحالية.
     */
    public function logout(Request $request): JsonResponse
    {
        // التحقق من المستخدم المصادق عليه.
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'status' => 'error',
                'message' => 'لا يوجد مستخدم مسجل الدخول.',
            ], 401);
        }

        // إنهاء جلسة المصادقة.
        Auth::guard('web')->logout();

        // إبطال الجلسة الحالية.
        $request->session()->invalidate();

        // إنشاء رمز CSRF جديد.
        $request->session()->regenerateToken();

        return response()->json([
            'status' => 'success',
            'message' => 'تم تسجيل الخروج بنجاح.',
        ]);
    }
}
