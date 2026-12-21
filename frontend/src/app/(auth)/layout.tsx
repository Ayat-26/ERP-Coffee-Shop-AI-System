
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-background p-4 sm:p-8"
    >
      <div className="flex w-full max-w-6xl overflow-hidden rounded-3xl bg-surface shadow-[0_20px_70px_rgba(69,40,25,0.12)]">

        {/* القسم التعريفي */}
        <section
          className="relative hidden min-h-[680px] w-[46%] flex-col justify-between overflow-hidden bg-cover bg-center p-10 lg:flex"
          style={{
            backgroundImage:
              "url('https://ialive.bwnet.com.tw/AC_Gallery/2024/10/4d412f4f-f51a-06b8-ea88-e7187be2bba0.jpg')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-primary-dark/40 via-primary-dark/30 to-primary-dark/90" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="h-1 w-10 rounded-full bg-accent" />
            <span className="text-sm font-semibold tracking-[0.18em] text-white/90">
              SMART BUSINESS MANAGEMENT
            </span>
          </div>

          <div className="relative z-10 max-w-md text-white">
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
              نظام مقاهي
            </h2>

            <p className="mt-6 text-xl font-semibold leading-relaxed text-primary-light">
              "اصنع لحظتك، وأدر أعمالك بذكاء."
            </p>

            <p className="mt-4 max-w-sm text-sm leading-8 text-white/80">
              نظام متكامل لإدارة موارد المقاهي وتنظيم عملياتها،
              من المبيعات والمخزون إلى الحسابات والموظفين،
              في منصة واحدة تمنحك تحكمًا أكبر ورؤية أوضح لأعمالك.
            </p>
          </div>
        </section>

        {/* قسم النماذج */}
        <section
          dir="rtl"
          className="flex min-h-[680px] w-full items-center justify-center bg-surface px-6 py-12 sm:px-12 lg:w-[54%] lg:px-16"
        >
          <div className="w-full max-w-md">
            {children}
          </div>
        </section>

      </div>
    </main>
  );
}
