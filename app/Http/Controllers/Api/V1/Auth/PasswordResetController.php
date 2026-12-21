<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules\Password as PasswordRule;

class PasswordResetController extends Controller
{
    /**
     * إرسال رابط استعادة كلمة المرور.
     */
    public function sendResetLink(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
            ],
        ]);

        $status = Password::broker('users')->sendResetLink([
            'email' => $validated['email'],
        ]);

        if ($status === Password::RESET_THROTTLED) {
            return response()->json([
                'status' => 'error',
                'message' => 'يرجى الانتظار قليلًا قبل طلب رابط استعادة جديد.',
            ], 429);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'إذا كان البريد الإلكتروني مسجلًا لدينا، فسيتم إرسال رابط استعادة كلمة المرور إليه.',
        ]);
    }

    /**
     * التحقق من رمز الاستعادة وتغيير كلمة المرور.
     */
    public function resetPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
            ],

            'token' => [
                'required',
                'string',
            ],

            'password' => [
                'required',
                'string',
                PasswordRule::min(12),
                'confirmed',
            ],
        ]);

      $status = Password::broker('users')->reset(
    [
        'email' => $validated['email'],
        'token' => $validated['token'],
        'password' => $validated['password'],
    ],
    function ($user) use ($validated) {
        $user->password_hash = $validated['password'];
        $user->save();
    }
);
        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'status' => 'error',
                'message' => 'رابط استعادة كلمة المرور غير صالح أو انتهت صلاحيته.',
            ], 422);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.',
        ]);
    }
}
