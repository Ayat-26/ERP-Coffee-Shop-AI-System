
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { apiRequest } from "@/lib/api";

interface ForgotPasswordResponse {
  status: string;
  message: string;
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("يرجى إدخال البريد الإلكتروني.");
      return;
    }

    try {
      setLoading(true);

      const response = await apiRequest<ForgotPasswordResponse>(
        "/api/v1/auth/forgot-password",
        {
          method: "POST",
          body: {
            email: email.trim(),
          },
        }
      );

      setSuccess(response.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر إرسال الطلب. يرجى المحاولة مرة أخرى."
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
          استعادة كلمة المرور
        </h1>

        <p className="mt-3 text-sm leading-7 text-text-secondary">
          لا تقلق! أدخل بريدك الإلكتروني المرتبط بحسابك،
          وسنرسل إليك رابطًا لإعادة تعيين كلمة المرور.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="البريد الإلكتروني"
          name="email"
          type="email"
          placeholder="example@company.com"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={loading}
          required
        />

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
          </div>
        )}

        <Button
          type="submit"
          loading={loading}
          disabled={loading}
          fullWidth
        >
          إرسال رابط الاستعادة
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
