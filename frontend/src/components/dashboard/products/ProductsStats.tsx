
import {
  Package,
  CheckCircle2,
  XCircle,
  Coffee,
  Layers3,
  Boxes,
  Wrench,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { ProductStats } from "@/types/product";

interface ProductsStatsProps {
  stats: ProductStats;
}

export default function ProductsStats({
  stats,
}: ProductsStatsProps) {
  return (
    <StatsGrid columns={4} className="mb-6">
      <StatCard
        title="إجمالي المنتجات"
        value={stats.total}
        icon={<Package size={21} />}
      />

      <StatCard
        title="المنتجات النشطة"
        value={stats.active}
        icon={<CheckCircle2 size={21} />}
      />

      <StatCard
        title="المنتجات غير النشطة"
        value={stats.inactive}
        icon={<XCircle size={21} />}
      />

      <StatCard
        title="المنتجات القابلة للبيع"
        value={stats.sellable}
        icon={<Coffee size={21} />}
      />

      <StatCard
        title="المنتجات نصف المصنعة"
        value={stats.semi_finished}
        icon={<Layers3 size={21} />}
      />

      <StatCard
        title="المواد الخام"
        value={stats.raw_material}
        icon={<Boxes size={21} />}
      />

      <StatCard
        title="الخدمات"
        value={stats.service}
        icon={<Wrench size={21} />}
      />
    </StatsGrid>
  );
}
