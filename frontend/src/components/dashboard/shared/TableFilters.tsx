
"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

interface TableFiltersProps {
  children: ReactNode;
  title?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export default function TableFilters({
  children,
  title,
  description,
  actions,
  className = "",
}: TableFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <section
      className={`rounded-lg border border-border bg-surface p-3 sm:p-4 ${className}`}
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-light text-primary">
            <SlidersHorizontal size={15} />
          </div>

          <div className="min-w-0">
            {title && (
              <h3 className="truncate text-xs font-semibold text-foreground sm:text-sm">
                {title}
              </h3>
            )}

            {description && (
              <p className="mt-0.5 truncate text-[10px] text-text-secondary sm:text-xs">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {actions}

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex h-8 shrink-0 items-center gap-1 rounded-md border border-border bg-surface px-2 text-[10px] font-medium text-text-secondary hover:border-accent hover:bg-surface-secondary hover:text-primary sm:h-9 sm:gap-2 sm:px-3 sm:text-xs"
          >
            {isExpanded ? "إخفاء" : "إظهار"}

            <ChevronDown
              size={13}
              className={isExpanded ? "rotate-180" : ""}
            />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-3 flex flex-row flex-wrap items-center gap-2.5 border-t border-border pt-3 sm:mt-4 sm:gap-3 sm:pt-4">
          {children}
        </div>
      )}
    </section>
  );
}
