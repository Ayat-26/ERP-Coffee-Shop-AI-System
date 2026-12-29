
import {
  Users,
  UserCheck,
  UserX,
  Truck,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { PersonnelStats as PersonnelStatsType } from "@/types/delivery";

interface PersonnelStatsProps {
  stats: PersonnelStatsType;
}

export default function PersonnelStats({
  stats,
}: PersonnelStatsProps) {
  return (
    <StatsGrid columns={4} className="mb-6">
      <StatCard
        title="إجمالي المناديب"
        value={stats.total}
        icon={<Users size={22} />}
      />

      <StatCard
        title="المناديب النشطون"
        value={stats.active}
        icon={<UserCheck size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="المناديب غير النشطين"
        value={stats.inactive}
        icon={<UserX size={22} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="لديهم عمليات توصيل"
        value={stats.with_deliveries}
        icon={<Truck size={22} />}
        iconClassName="bg-info-light text-info"
      />
    </StatsGrid>
  );
}
