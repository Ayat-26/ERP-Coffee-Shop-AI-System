
import {
  CreditCard,
  Power,
  Monitor,
} from "lucide-react";

import StatCard from "@/components/dashboard/shared/StatCard";

import type { PosTerminalStats } from "@/types/pos-terminal";

interface PosTerminalsStatsProps {
  stats: PosTerminalStats;
}

export default function PosTerminalsStats({
  stats,
}: PosTerminalsStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        title="إجمالي الأجهزة"
        value={stats.total}
        icon={<CreditCard />}
        description="أجهزة نقاط البيع المحمّلة"
      />

      <StatCard
        title="الأجهزة النشطة"
        value={stats.active}
        icon={<Power />}
        description="الأجهزة المتاحة للاستخدام"
      />

      <StatCard
        title="الأجهزة غير النشطة"
        value={stats.inactive}
        icon={<Monitor />}
        description="الأجهزة غير المتاحة للاستخدام"
      />
    </div>
  );
}
