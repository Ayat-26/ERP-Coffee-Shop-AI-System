
import { apiRequest } from "@/lib/api";
import type {
  ApiResponse,
  AuthResponse,
  LoginCredentials,
  User,
} from "@/types/auth";

export const authService = {
  async getCsrfCookie(): Promise<void> {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      throw new Error("API URL is not configured.");
    }

    const response = await fetch(
      `${apiUrl}/sanctum/csrf-cookie`,
      {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error("تعذر تهيئة جلسة تسجيل الدخول.");
    }
  },

  async login(
    credentials: LoginCredentials
  ): Promise<AuthResponse> {
    await this.getCsrfCookie();

    return apiRequest<AuthResponse>("/api/v1/auth/login", {
      method: "POST",
      body: credentials,
    });
  },

  async me(): Promise<User> {
    const response = await apiRequest<AuthResponse>(
      "/api/v1/auth/me"
    );

    return response.user;
  },

  async logout(): Promise<ApiResponse> {
  // تحديث CSRF Cookie قبل تنفيذ تسجيل الخروج
  await this.getCsrfCookie();

  // إرسال طلب تسجيل الخروج باستخدام الرمز الجديد
  return apiRequest<ApiResponse>("/api/v1/auth/logout", {
    method: "POST",
  });
},
};
