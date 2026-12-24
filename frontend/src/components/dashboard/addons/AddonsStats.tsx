
"use client";

import {
  Package,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { AddonStats } from "@/types/addon";

interface AddonsStatsProps {
  stats: AddonStats;
}

export default function AddonsStats({
  stats,
}: AddonsStatsProps) {
  return (
    <StatsGrid columns={3}>
      <StatCard
        title="إجمالي الإضافات"
        value={stats.total}
        icon={<Package />}
      />

      <StatCard
        title="الإضافات النشطة"
        value={stats.active}
        icon={<CheckCircle2 />}
      />

      <StatCard
        title="الإضافات غير النشطة"
        value={stats.inactive}
        icon={<XCircle />}
      />
    </StatsGrid>
  );
}
