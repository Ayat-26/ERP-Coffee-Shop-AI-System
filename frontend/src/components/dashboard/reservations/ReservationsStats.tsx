
import {
  CalendarDays,
  Clock,
  CalendarCheck,
  Armchair,
  CheckCircle2,
  Ban,
  UserX,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { ReservationStats } from "@/types/reservation";

interface ReservationsStatsProps {
  stats: ReservationStats;
}

export default function ReservationsStats({
  stats,
}: ReservationsStatsProps) {
  return (
    <StatsGrid columns={3} className="mb-6">
      <StatCard
        title="إجمالي الحجوزات"
        value={stats.total}
        icon={<CalendarDays size={22} />}
      />

      <StatCard
        title="قيد الانتظار"
        value={stats.pending}
        icon={<Clock size={22} />}
        iconClassName="bg-warning-light text-warning"
      />

      <StatCard
        title="الحجوزات المؤكدة"
        value={stats.confirmed}
        icon={<CalendarCheck size={22} />}
        iconClassName="bg-info-light text-info"
      />

      <StatCard
        title="تم التسكين"
        value={stats.seated}
        icon={<Armchair size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="الحجوزات المكتملة"
        value={stats.completed}
        icon={<CheckCircle2 size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="الحجوزات الملغاة"
        value={stats.cancelled}
        icon={<Ban size={22} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="لم يحضر"
        value={stats.no_show}
        icon={<UserX size={22} />}
        iconClassName="bg-danger-light text-danger"
      />
    </StatsGrid>
  );
}
