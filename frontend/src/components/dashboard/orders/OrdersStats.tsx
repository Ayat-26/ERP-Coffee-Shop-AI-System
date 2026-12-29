
"use client";

import { ClipboardList, CheckCircle2, Clock, XCircle } from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

export interface OrdersStatsData {
  total: number;
  completed: number;
  pending: number;
  cancelled: number;
}

interface OrdersStatsProps {
  stats: OrdersStatsData;
}

export default function OrdersStats({
  stats,
}: OrdersStatsProps) {
  return (
    <StatsGrid columns={4}>
      <StatCard
        title="إجمالي الطلبات"
        value={stats.total}
        icon={<ClipboardList size={20} />}
        iconClassName="bg-primary-light text-primary"
      />

      <StatCard
        title="الطلبات المكتملة"
        value={stats.completed}
        icon={<CheckCircle2 size={20} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="الطلبات قيد المعالجة"
        value={stats.pending}
        icon={<Clock size={20} />}
        iconClassName="bg-warning-light text-warning"
      />

      <StatCard
        title="الطلبات الملغاة"
        value={stats.cancelled}
        icon={<XCircle size={20} />}
        iconClassName="bg-danger-light text-danger"
      />
    </StatsGrid>
  );
}
