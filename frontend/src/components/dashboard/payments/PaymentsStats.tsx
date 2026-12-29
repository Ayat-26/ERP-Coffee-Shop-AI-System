"use client";

import {
  Receipt,
  CheckCircle2,
  Wallet,
  Banknote,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

export interface PaymentsStatsData {
  total: number;
  completed: number;
  totalAmount: number;
  cash: number;
}

interface PaymentsStatsProps {
  stats: PaymentsStatsData;
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function PaymentsStats({
  stats,
}: PaymentsStatsProps) {
  return (
    <StatsGrid columns={4}>
      <StatCard
        title="إجمالي المدفوعات"
        value={stats.total}
        icon={<Receipt size={20} />}
        iconClassName="bg-primary-light text-primary"
      />

      <StatCard
        title="المدفوعات المكتملة"
        value={stats.completed}
        icon={<CheckCircle2 size={20} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="إجمالي المبالغ المحصلة"
        value={formatAmount(stats.totalAmount)}
        icon={<Wallet size={20} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="مدفوعات نقدية"
        value={stats.cash}
        icon={<Banknote size={20} />}
        iconClassName="bg-warning-light text-warning"
      />
    </StatsGrid>
  );
}