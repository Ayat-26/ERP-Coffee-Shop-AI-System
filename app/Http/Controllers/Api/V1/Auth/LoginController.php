<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class LoginController extends Controller
{
    /**
     * تسجيل دخول المستخدم.
     */
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:160'],
            'password' => ['required', 'string'],
        ]);

        // البحث باستخدام اسم المستخدم أو البريد الإلكتروني.
        $user = User::query()
            ->where(function ($query) use ($validated) {
                $query->where('username', $validated['identifier'])
                    ->orWhere('email', $validated['identifier']);
            })
            ->first();

        // التحقق من بيانات الدخول وحالة الحساب.
        if (
            !$user ||
            !$user->is_active ||
            !Hash::check($validated['password'], $user->password_hash)
        ) {
            return response()->json([
                'status' => 'error',
                'message' => 'بيانات تسجيل الدخول غير صحيحة.',
            ], 401);
        }

        // منع الدخول حتى إكمال إعداد التحقق متعدد العوامل.
        if ($user->mfa_enabled) {
            return response()->json([
                'status' => 'error',
                'message' => 'الحساب يتطلب إكمال التحقق متعدد العوامل.',
            ], 403);
        }

        // إنشاء جلسة المصادقة.
        Auth::guard('web')->login($user);

        // تجديد معرف الجلسة للحماية من Session Fixation.
        $request->session()->regenerate();

        // تحديث آخر وقت لتسجيل الدخول.
        $user->forceFill([
            'last_login_at' => now(),
        ])->save();

        return response()->json([
            'status' => 'success',
            'message' => 'تم تسجيل الدخول بنجاح.',
            'user' => [
                'user_id' => $user->user_id,
                'company_id' => $user->company_id,
                'employee_id' => $user->employee_id,
                'username' => $user->username,
                'email' => $user->email,
                'is_active' => $user->is_active,
                'mfa_enabled' => $user->mfa_enabled,
            ],
        ]);
    }
}