<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class PasswordController extends Controller
{
    /**
     * تغيير كلمة مرور المستخدم الحالي.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => [
                'required',
                'string',
            ],
            'password' => [
                'required',
                'string',
                'min:12',
                'confirmed',
                'different:current_password',
            ],
        ]);

        $user = $request->user();

        // التحقق من كلمة المرور الحالية.
        if (!Hash::check(
            $validated['current_password'],
            $user->password_hash
        )) {
            throw ValidationException::withMessages([
                'current_password' => [
                    'كلمة المرور الحالية غير صحيحة.',
                ],
            ]);
        }

        // تحديث كلمة المرور.
        // يتولى hashed cast في User Model تشفيرها تلقائيًا.
        $user->password_hash = $validated['password'];
        $user->save();

        // تجديد معرف الجلسة ورمز CSRF.
        $request->session()->regenerate();

        return response()->json([
            'status' => 'success',
            'message' => 'تم تغيير كلمة المرور بنجاح.',
        ]);
    }
}