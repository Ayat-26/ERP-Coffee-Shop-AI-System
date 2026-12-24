
"use client";

import { Package, CheckCircle2, XCircle } from "lucide-react";

import StatCard from "@/components/dashboard/shared/StatCard";
import type { IngredientStats } from "@/types/ingredient";

interface IngredientsStatsProps {
  stats: IngredientStats;
}

export default function IngredientsStats({
  stats,
}: IngredientsStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        title="إجمالي المكونات"
        value={stats.total}
        icon={<Package />}
      />

      <StatCard
        title="المكونات النشطة"
        value={stats.active}
        icon={<CheckCircle2 />}
      />

      <StatCard
        title="المكونات غير النشطة"
        value={stats.inactive}
        icon={<XCircle />}
      />
    </div>
  );
}
