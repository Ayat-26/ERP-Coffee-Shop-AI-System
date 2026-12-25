
"use client";

import {
  Monitor,
  Hash,
  Wallet,
  CalendarClock,
} from "lucide-react";

import type { PosSession, PosTerminal } from "@/types/pos";

import Button from "@/components/ui/Button";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import PageHeader from "@/components/dashboard/shared/PageHeader";
import StatCard from "@/components/dashboard/shared/StatCard";

interface PosSessionHeaderProps {
  session: PosSession;
  terminal?: PosTerminal;
  onClose: () => void;
}

export default function PosSessionHeader({
  session,
  terminal,
  onClose,
}: PosSessionHeaderProps) {
  const formatDate = (value?: string | null) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("ar-YE-u-nu-latn", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  const formatMoney = (value?: number | string | null) => {
    const amount = Number(value ?? 0);

    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
  };

  const terminalName =
    terminal?.terminal_name ??
    session.terminal?.terminal_name ??
    "غير محدد";

  const terminalCode =
    terminal?.terminal_code ??
    session.terminal?.terminal_code ??
    "—";

  return (
    <section className="min-w-0">
      <PageHeader
        title="نقطة البيع"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label={
                session.status === "OPEN"
                  ? "الجلسة مفتوحة"
                  : "الجلسة مغلقة"
              }
              variant={
                session.status === "OPEN"
                  ? "success"
                  : "neutral"
              }
            />

            {session.status === "OPEN" && (
              <Button
                type="button"
                variant="danger"
                onClick={onClose}
              >
                إغلاق الجلسة
              </Button>
            )}
          </div>
        }
      />

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="جهاز نقطة البيع"
          value={terminalName}
          description={terminalCode}
          icon={<Monitor />}
          className="[&>div>div>div>p:nth-child(2)]:text-base sm:[&>div>div>div>p:nth-child(2)]:text-lg"
        />

        <StatCard
          title="رقم الجلسة"
          value={`#${session.session_id}`}
          icon={<Hash />}
        />

        <StatCard
          title="الرصيد الافتتاحي"
          value={`${formatMoney(session.opening_cash)} ر.ي`}
          icon={<Wallet />}
        />

        <StatCard
          title="تاريخ فتح الجلسة"
          value={formatDate(session.opened_at)}
          icon={<CalendarClock />}
          className="[&>div>div>div>p:nth-child(2)]:text-base sm:[&>div>div>div>p:nth-child(2)]:text-lg"
        />
      </div>
    </section>
  );
}
