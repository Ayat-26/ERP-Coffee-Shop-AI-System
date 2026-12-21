
import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";
import Image from "next/image";

export const metadata: Metadata = {
  title: "تسجيل الدخول | Coffee ERP",
};

export default function LoginPage() {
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
          مرحبًا بعودتك
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          أدخل بيانات حسابك للمتابعة إلى لوحة التحكم
        </p>
      </div>

      <LoginForm />

      <div className="mt-5 text-left">
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-primary transition-colors hover:underline"
        >
          نسيت كلمة المرور؟
        </Link>
      </div>

      <div className="mt-8 border-t border-border pt-5 text-center">
        <p className="text-xs text-text-muted">
          جميع الحقوق محفوظة © 2026 Coffee ERP
        </p>
      </div>
    </div>
  );
}
