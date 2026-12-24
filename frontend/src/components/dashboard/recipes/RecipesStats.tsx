
import {
  BookOpen,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { RecipeStats } from "@/types/recipe";

interface RecipesStatsProps {
  stats: RecipeStats;
}

export default function RecipesStats({
  stats,
}: RecipesStatsProps) {
  return (
    <StatsGrid columns={3} className="mb-6">
      <StatCard
        title="إجمالي الوصفات"
        value={stats.total}
        icon={<BookOpen size={22} />}
      />

      <StatCard
        title="الوصفات النشطة"
        value={stats.active}
        icon={<CheckCircle2 size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="الوصفات غير النشطة"
        value={stats.inactive}
        icon={<XCircle size={22} />}
        iconClassName="bg-danger-light text-danger"
      />
    </StatsGrid>
  );
}
