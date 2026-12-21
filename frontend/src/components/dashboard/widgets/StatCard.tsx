// frontend/src/components/dashboard/widgets/StatCard.tsx
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon?: LucideIcon;
  trend?: { value: string; positive: boolean };
  color?: "primary" | "success" | "warning" | "danger" | "info";
}

const colorMap = {
  primary: "bg-primary-light text-primary",
  success: "bg-success-light text-success",
  warning: "bg-warning-light text-warning",
  danger: "bg-danger-light text-danger",
  info: "bg-info-light text-info",
};

export default function StatCard({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  color = "primary",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-text-secondary">{title}</p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-foreground">
              {value}
            </span>
            {unit && (
              <span className="text-xs text-text-muted">{unit}</span>
            )}
          </div>
          {trend && (
            <p
              className={`mt-2 text-[11px] font-semibold ${
                trend.positive ? "text-success" : "text-danger"
              }`}
            >
              {trend.positive ? "▲" : "▼"} {trend.value}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colorMap[color]}`}
          >
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  );
}