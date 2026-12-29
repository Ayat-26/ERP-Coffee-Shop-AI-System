import {
  Armchair,
  CheckCircle2,
  Users,
  CalendarCheck,
  Ban,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { CafeTableStats } from "@/types/cafe-table";

interface CafeTablesStatsProps {
  stats: CafeTableStats;
}

export default function CafeTablesStats({
  stats,
}: CafeTablesStatsProps) {
  return (
    <StatsGrid columns={3} className="mb-6">
      <StatCard
        title="إجمالي الطاولات"
        value={stats.total}
        icon={<Armchair size={22} />}
      />

      <StatCard
        title="الطاولات المتاحة"
        value={stats.available}
        icon={<CheckCircle2 size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="الطاولات المشغولة"
        value={stats.occupied}
        icon={<Users size={22} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="الطاولات المحجوزة"
        value={stats.reserved}
        icon={<CalendarCheck size={22} />}
        iconClassName="bg-warning-light text-warning"
      />

      <StatCard
        title="خارج الخدمة"
        value={stats.out_of_service}
        icon={<Ban size={22} />}
        iconClassName="bg-info-light text-info"
      />
    </StatsGrid>
  );
}