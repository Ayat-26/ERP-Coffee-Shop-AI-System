
import {
  Folder,
  FolderTree,
  CheckCircle2,
  XCircle,
  Layers3,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";
import type { CategoryStats } from "@/types/category";

interface CategoriesStatsProps {
  stats: CategoryStats;
}

export default function CategoriesStats({
  stats,
}: CategoriesStatsProps) {
  return (
    <StatsGrid columns={3} className="mb-6">
      <StatCard
        title="إجمالي التصنيفات"
        value={stats.total}
        icon={<Folder size={22} />}
      />

      <StatCard
        title="التصنيفات النشطة"
        value={stats.active}
        icon={<CheckCircle2 size={22} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="التصنيفات غير النشطة"
        value={stats.inactive}
        icon={<XCircle size={22} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="التصنيفات الرئيسية"
        value={stats.main}
        icon={<Layers3 size={22} />}
        iconClassName="bg-info-light text-info"
      />

      <StatCard
        title="التصنيفات الفرعية"
        value={stats.sub}
        icon={<FolderTree size={22} />}
        iconClassName="bg-warning-light text-warning"
      />
    </StatsGrid>
  );
}
