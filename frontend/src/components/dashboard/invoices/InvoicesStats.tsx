
"use client";

import {
  FileText,
  FileEdit,
  FileCheck,
  CheckCircle2,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { InvoiceStats } from "@/types/invoice";

interface InvoicesStatsProps {
  stats: InvoiceStats;
}

export default function InvoicesStats({
  stats,
}: InvoicesStatsProps) {
  return (
    <StatsGrid columns={4}>
      <StatCard
        title="إجمالي الفواتير"
        value={stats.total}
        icon={<FileText size={20} />}
        iconClassName="bg-primary-light text-primary"
      />


      <StatCard
        title="الفواتير الصادرة"
        value={stats.issued}
        icon={<FileCheck size={20} />}
        iconClassName="bg-info-light text-info"
      />

  
    </StatsGrid>
  );
}
