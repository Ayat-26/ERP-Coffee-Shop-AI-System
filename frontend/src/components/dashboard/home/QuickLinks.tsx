import Link from "next/link";

import {
  FileChartColumn,
  Boxes,
  Wallet,
  BrainCircuit,
  ArrowLeft,
} from "lucide-react";

import SectionTitle from "@/components/dashboard/shared/SectionTitle";

const links = [
  {
    title: "تقرير المبيعات",
    description: "ملخص المبيعات حسب الفترة",
    href: "/dashboard/invoices",
    icon: FileChartColumn,
  },
  {
    title: "تقرير المخزون",
    description: "أرصدة وحركات المخزون",
    href: "/dashboard/inventory-balances",
    icon: Boxes,
  },
  {
    title: "تقرير الرواتب",
    description: "ملخص الرواتب الشهرية",
    href: "/dashboard/payroll-runs",
    icon: Wallet,
  },
  {
    title: "تقرير الذكاء الاصطناعي",
    description: "التنبؤات والتوصيات",
    href: "/dashboard/ai-forecasts",
    icon: BrainCircuit,
  },
];

export default function QuickLinks() {
  return (
    <section className="min-w-0 rounded-lg border border-border bg-surface p-3 sm:p-5">
      <SectionTitle title="الوصول السريع" />

      <div className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-w-0 items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-surface-secondary"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Icon size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {link.title}
                </p>

                <p className="mt-1 truncate text-xs text-text-secondary">
                  {link.description}
                </p>
              </div>

              <ArrowLeft
                size={16}
                className="shrink-0 text-text-muted"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}