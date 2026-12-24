import {
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  Asterisk,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { ProductModifierStats } from "@/types/product-modifier";

interface ProductModifiersStatsProps {
  stats: ProductModifierStats;
}

export default function ProductModifiersStats({
  stats,
}: ProductModifiersStatsProps) {
  return (
    <StatsGrid columns={3} className="mb-6">
      <StatCard
        title="إجمالي المعدّلات"
        value={stats.total}
        icon={<SlidersHorizontal size={22} />}
      />

      <StatCard
        title="المعدّلات النشطة"
        value={stats.active}
        icon={<CheckCircle2 size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="المعدّلات غير النشطة"
        value={stats.inactive}
        icon={<XCircle size={22} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="المعدّلات المطلوبة"
        value={stats.required}
        icon={<Asterisk size={22} />}
        iconClassName="bg-info-light text-info"
      />
    </StatsGrid>
  );
}