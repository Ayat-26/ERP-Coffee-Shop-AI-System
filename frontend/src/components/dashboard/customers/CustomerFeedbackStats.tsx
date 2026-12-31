
"use client";

import {
  MessageSquare,
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
} from "lucide-react";

import StatsGrid from "@/components/dashboard/shared/StatsGrid";
import StatCard from "@/components/dashboard/shared/StatCard";

import type { CustomerFeedbackStats } from "@/types/customer";

interface CustomerFeedbackStatsProps {
  stats: CustomerFeedbackStats;
}

export default function CustomerFeedbackStats({
  stats,
}: CustomerFeedbackStatsProps) {
  return (
    <StatsGrid columns={5}>
      <StatCard
        title="إجمالي الآراء"
        value={stats.total}
        icon={<MessageSquare size={20} />}
        iconClassName="bg-primary-light text-primary"
      />

      <StatCard
        title="متوسط التقييم"
        value={Number(stats.average_rating).toFixed(1)}
        icon={<Star size={20} />}
        iconClassName="bg-warning-light text-warning"
      />

      <StatCard
        title="الآراء الإيجابية"
        value={stats.positive}
        icon={<ThumbsUp size={20} />}
        iconClassName="bg-success-light text-success"
      />

      <StatCard
        title="الآراء السلبية"
        value={stats.negative}
        icon={<ThumbsDown size={20} />}
        iconClassName="bg-danger-light text-danger"
      />

      <StatCard
        title="محايدة ومختلطة"
        value={stats.neutral + stats.mixed}
        icon={<MessageCircle size={20} />}
        iconClassName="bg-info-light text-info"
      />
    </StatsGrid>
  );
}
