
import type { ReactNode } from "react";

type StatusVariant =
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "neutral";

interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  dot?: boolean;
  icon?: ReactNode;
  className?: string;
}

const variantClasses: Record<StatusVariant, string> = {
  success: "bg-success-light text-success",
  danger: "bg-danger-light text-danger",
  warning: "bg-warning-light text-warning",
  info: "bg-info-light text-info",
  neutral: "bg-surface-secondary text-text-secondary",
};

const dotClasses: Record<StatusVariant, string> = {
  success: "bg-success",
  danger: "bg-danger",
  warning: "bg-warning",
  info: "bg-info",
  neutral: "bg-text-muted",
};

export default function StatusBadge({
  label,
  variant = "neutral",
  dot = true,
  icon,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`
        inline-flex
        w-fit
        max-w-full
        items-center
        gap-1
        rounded-full
        px-2
        py-0.5
        text-[10px]
        font-medium
        leading-5
        sm:gap-1.5
        sm:px-2.5
        sm:py-1
        sm:text-xs
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {icon && (
        <span className="shrink-0 [&>svg]:h-3 [&>svg]:w-3 sm:[&>svg]:h-3.5 sm:[&>svg]:w-3.5">
          {icon}
        </span>
      )}

      {dot && !icon && (
        <span
          className={`h-1 w-1 shrink-0 rounded-full sm:h-1.5 sm:w-1.5 ${dotClasses[variant]}`}
        />
      )}

      <span className="truncate">{label}</span>
    </span>
  );
}
