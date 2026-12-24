import {
  Banknote,
  ShoppingCart,
  Users,
  Package,
  CalendarDays,
  Truck,
  AlertTriangle,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { DashboardStatistics } from "@/types/dashboard";

interface DashboardStatsProps {
  stats: DashboardStatistics;
}

const formatCurrency = (value: number) =>
  `${new Intl.NumberFormat("ar-YE", {
    maximumFractionDigits: 0,
  }).format(value)} ر.ي`;

export default function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <StatsGrid columns={4} className="mb-6">
      <StatCard
        title="إجمالي المبيعات"
        value={formatCurrency(stats.total_sales)}
        icon={<Banknote />}
      />

      <StatCard
        title="إجمالي الطلبات"
        value={stats.total_orders}
        icon={<ShoppingCart />}
      />

      <StatCard
        title="العملاء"
        value={stats.total_customers}
        icon={<Users />}
      />

      <StatCard
        title="المنتجات"
        value={stats.total_products}
        icon={<Package />}
      />

      <StatCard
        title="مبيعات اليوم"
        value={formatCurrency(stats.today_sales)}
        icon={<CalendarDays />}
      />

      <StatCard
        title="طلبات اليوم"
        value={stats.today_orders}
        icon={<ShoppingCart />}
      />

      <StatCard
        title="توصيلات معلقة"
        value={stats.pending_deliveries}
        icon={<Truck />}
      />

      <StatCard
        title="مخزون منخفض"
        value={stats.low_stock_items}
        icon={<AlertTriangle />}
      />
    </StatsGrid>
  );
}