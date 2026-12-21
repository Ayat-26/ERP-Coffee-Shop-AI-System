<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    /**
     * عرض بيانات المستخدم المسجل دخوله حاليًا.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب بيانات المستخدم بنجاح.',
            'user' => [
                'user_id' => $user->user_id,
                'company_id' => $user->company_id,
                'employee_id' => $user->employee_id,
                'username' => $user->username,
                'email' => $user->email,
                'is_active' => $user->is_active,
                'mfa_enabled' => $user->mfa_enabled,
                'last_login_at' => $user->last_login_at,
            ],
        ]);
    }
}