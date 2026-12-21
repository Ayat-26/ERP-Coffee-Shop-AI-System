
"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { apiRequest } from "@/lib/api";
import { Eye, EyeOff } from "lucide-react";

interface ResetPasswordResponse {
  status: string;
  message: string;
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!token || !email) {
      setError("رابط استعادة كلمة المرور غير مكتمل.");
      return;
    }

    if (password.length < 12) {
      setError("يجب أن تتكون كلمة المرور من 12 حرفًا على الأقل.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("كلمتا المرور غير متطابقتين.");
      return;
    }

    try {
      setLoading(true);

      await apiRequest<null>("/sanctum/csrf-cookie");

      const response = await apiRequest<ResetPasswordResponse>(
        "/api/v1/auth/reset-password",
        {
          method: "POST",
          body: {
            email,
            token,
            password,
            password_confirmation: passwordConfirmation,
          },
        }
      );

      setSuccess(response.message);

      setTimeout(() => {
        router.replace("/login");
      }, 2500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير كلمة المرور. يرجى المحاولة مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <div className="mb-9 text-center">
       <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center">
  <Image
    src="/images/logo.png"
    alt="Coffee ERP"
    width={64}
    height={64}
    className="object-contain"
    priority
  />
</div>

        <h1 className="text-2xl font-bold text-foreground">
          تعيين كلمة مرور جديدة
        </h1>

        <p className="mt-3 text-sm leading-7 text-text-secondary">
          أنشئ كلمة مرور جديدة وآمنة لتتمكن من الدخول إلى حسابك مرة أخرى.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
     <div className="space-y-2">
  <label
    htmlFor="password"
    className="block text-sm font-medium text-foreground"
  >
    كلمة المرور الجديدة
  </label>

  <div className="relative">
    <Input
      id="password"
      label=""
      name="password"
      type={showPassword ? "text" : "password"}
      placeholder="أدخل كلمة المرور الجديدة"
      autoComplete="new-password"
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      disabled={loading || !!success}
      required
      className="pe-12"
    />

    <button
      type="button"
      onClick={() => setShowPassword((value) => !value)}
      disabled={loading || !!success}
      className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-primary-light hover:text-primary"
      aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
    >
      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  </div>
</div>
<div className="space-y-2">
  <label
    htmlFor="password_confirmation"
    className="block text-sm font-medium text-foreground"
  >
    تأكيد كلمة المرور
  </label>

  <div className="relative">
    <Input
      id="password_confirmation"
      label=""
      name="password_confirmation"
      type={showConfirmation ? "text" : "password"}
      placeholder="أعد إدخال كلمة المرور"
      autoComplete="new-password"
      value={passwordConfirmation}
      onChange={(event) =>
        setPasswordConfirmation(event.target.value)
      }
      disabled={loading || !!success}
      required
      className="pe-12"
    />

    <button
      type="button"
      onClick={() => setShowConfirmation((value) => !value)}
      disabled={loading || !!success}
      className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-primary-light hover:text-primary"
      aria-label={
        showConfirmation
          ? "إخفاء تأكيد كلمة المرور"
          : "إظهار تأكيد كلمة المرور"
      }
    >
      {showConfirmation ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  </div>
</div>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-lg border border-success/20 bg-success-light px-4 py-3 text-sm text-success"
          >
            {success}
            <p className="mt-2 text-xs">
              سيتم تحويلك إلى صفحة تسجيل الدخول...
            </p>
          </div>
        )}

        <Button
          type="submit"
          loading={loading}
          disabled={loading || !!success}
          fullWidth
        >
          تغيير كلمة المرور
        </Button>
      </form>

      <div className="mt-7 border-t border-border pt-5 text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-primary hover:underline"
        >
          العودة إلى تسجيل الدخول
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-10 text-center text-sm text-text-secondary">
          جارٍ تحميل الصفحة...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
