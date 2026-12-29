"use client";

import {
  CalendarDays,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { WorkShiftStats } from "@/types/work-shift";

interface WorkShiftsStatsProps {
  stats: WorkShiftStats;
}

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

export default function WorkShiftsStats({
  stats,
}: WorkShiftsStatsProps) {
  return (
    <StatsGrid columns={3}>
      <StatCard
        title="إجمالي قوالب الورديات"
        value={numberFormatter.format(stats.total)}
        icon={<CalendarDays />}
      />

      <StatCard
        title="الورديات النشطة"
        value={numberFormatter.format(stats.active)}
        icon={<CheckCircle2 />}
      />

      <StatCard
        title="الورديات غير النشطة"
        value={numberFormatter.format(stats.inactive)}
        icon={<XCircle />}
      />
    </StatsGrid>
  );
}