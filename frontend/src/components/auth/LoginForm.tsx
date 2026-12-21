
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { authService } from "@/services/auth.service";
import { Eye, EyeOff } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("يرجى إدخال اسم المستخدم وكلمة المرور.");
      return;
    }

    try {
      setLoading(true);

      await authService.login({
        identifier: identifier.trim(),
        password,
      });

      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* عنوان النموذج */}
      <div className="mb-2">
       
      </div>

      {/* اسم المستخدم */}
      <div className="space-y-2">
        <Input
          label="اسم المستخدم أو البريد الإلكتروني"
          name="identifier"
          type="text"
          placeholder="أدخل اسم المستخدم أو البريد الإلكتروني"
          autoComplete="username"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          disabled={loading}
          required
          className="transition-all duration-200 focus:ring-2 focus:ring-primary/10"
        />
      </div>

      {/* كلمة المرور */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="password"
            className="text-sm font-semibold text-foreground"
          >
            كلمة المرور
          </label>
        </div>

        <div className="relative">
          <Input
            id="password"
            name="password"
            label=""
            type={showPassword ? "text" : "password"}
            placeholder="أدخل كلمة المرور"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
            required
            className="ps-20 transition-all duration-200 focus:ring-2 focus:ring-primary/10"
          />

        <button
  type="button"
  onClick={() => setShowPassword((value) => !value)}
  disabled={loading}
  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-primary-light hover:text-primary disabled:opacity-50"
  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
>
  {showPassword ? (
    <EyeOff size={19} strokeWidth={1.8} />
  ) : (
    <Eye size={19} strokeWidth={1.8} />
  )}
</button>
        </div>
      </div>

      {/* رسالة الخطأ */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger-light/70 px-4 py-3 text-sm text-danger"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-danger/10 font-bold">
            !
          </span>
          <p className="leading-6">{error}</p>
        </div>
      )}

      {/* زر تسجيل الدخول */}
      <div className="pt-2">
        <Button
          type="submit"
          loading={loading}
          fullWidth
        >
          تسجيل الدخول
        </Button>
      </div>

      {/* رسالة توضيحية */}
      <p className="text-center text-xs leading-6 text-text-muted">
        تسجيل دخول آمن لإدارة أعمالك وبيانات منشأتك.
      </p>
    </form>
  );
}
