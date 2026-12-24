
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  trend?: {
    value: string;
    positive?: boolean;
  };
  iconClassName?: string;
  className?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  description,
  trend,
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`min-w-0 rounded-lg border border-border bg-surface p-2.5 sm:p-4 ${className}`}
    >
      <div className="flex items-start justify-between gap-1.5 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-medium text-text-secondary sm:text-sm">
            {title}
          </p>

          <p className="mt-1.5 break-words text-lg font-bold tabular-nums text-foreground sm:mt-2 sm:text-2xl">
            {value}
          </p>

          {description && (
            <p className="mt-1 text-[10px] leading-4 text-text-muted sm:mt-1.5 sm:text-xs sm:leading-5">
              {description}
            </p>
          )}
        </div>

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary-light text-primary sm:h-10 sm:w-10 sm:rounded-lg">
          <span className="flex items-center justify-center [&>svg]:h-4 [&>svg]:w-4 sm:[&>svg]:h-5 sm:[&>svg]:w-5">
            {icon}
          </span>
        </div>
      </div>

      {trend && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-border pt-2 sm:mt-3 sm:gap-2 sm:pt-2.5">
          <span
            className={`text-[10px] font-semibold sm:text-xs ${
              trend.positive ? "text-success" : "text-danger"
            }`}
          >
            {trend.value}
          </span>

          <span className="text-[10px] text-text-muted sm:text-xs">
            مقارنة بالفترة السابقة
          </span>
        </div>
      )}
    </div>
  );
}
