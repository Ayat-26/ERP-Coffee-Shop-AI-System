
import {
  Truck,
  Clock,
  UserCheck,
  Package,
  CheckCircle2,
  AlertTriangle,
  Ban,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { DeliveryStats } from "@/types/delivery";

interface DeliveriesStatsProps {
  stats: DeliveryStats;
}

export default function DeliveriesStats({
  stats,
}: DeliveriesStatsProps) {
  return (
    <StatsGrid columns={3} className="mb-6">
      <StatCard
        title="إجمالي عمليات التوصيل"
        value={stats.total}
        icon={<Truck size={22} />}
      />

      <StatCard
        title="قيد الانتظار"
        value={stats.pending}
        icon={<Clock size={22} />}
        iconClassName="bg-warning-light text-warning"
      />

      <StatCard
        title="تم تعيين مندوب"
        value={stats.assigned}
        icon={<UserCheck size={22} />}
        iconClassName="bg-info-light text-info"
      />

      <StatCard
        title="تم استلام الطلب"
        value={stats.picked_up}
        icon={<Package size={22} />}
        iconClassName="bg-info-light text-info"
      />

      <StatCard
        title="في الطريق"
        value={stats.on_the_way}
        icon={<Truck size={22} />}
        iconClassName="bg-warning-light text-warning"
      />

      <StatCard
        title="تم التوصيل"
        value={stats.delivered}
        icon={<CheckCircle2 size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="فشل التوصيل"
        value={stats.failed}
        icon={<AlertTriangle size={22} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="ملغاة"
        value={stats.cancelled}
        icon={<Ban size={22} />}
        iconClassName="bg-danger-light text-danger"
      />
    </StatsGrid>
  );
}
