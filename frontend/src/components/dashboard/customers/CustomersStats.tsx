
"use client";

import {
  Users,
  UserCheck,
  UserX,
  UserRound,
  Building2,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { CustomerStats } from "@/types/customer";

interface CustomersStatsProps {
  stats: CustomerStats;
}

export default function CustomersStats({
  stats,
}: CustomersStatsProps) {
  return (
    <StatsGrid columns={5}>
      <StatCard
        title="إجمالي العملاء"
        value={stats.total}
        icon={<Users size={20} />}
        iconClassName="bg-primary-light text-primary"
      />

      <StatCard
        title="العملاء النشطون"
        value={stats.active}
        icon={<UserCheck size={20} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="العملاء غير النشطين"
        value={stats.inactive}
        icon={<UserX size={20} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="الأفراد"
        value={stats.individual}
        icon={<UserRound size={20} />}
        iconClassName="bg-warning-light text-warning"
      />

      <StatCard
        title="الشركات"
        value={stats.corporate}
        icon={<Building2 size={20} />}
        iconClassName="bg-primary-light text-primary"
      />
    </StatsGrid>
  );
}
