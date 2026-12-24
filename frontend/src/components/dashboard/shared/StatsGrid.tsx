
import type { ReactNode } from "react";

interface StatsGridProps {
  children: ReactNode;
  columns?: 2 | 3 | 4 | 5;
  className?: string;
}

const columnClasses = {
  2: "grid-cols-2",
  3: "grid-cols-2 xl:grid-cols-3",
  4: "grid-cols-2 xl:grid-cols-4",
  5: "grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
};

export default function StatsGrid({
  children,
  columns = 4,
  className = "",
}: StatsGridProps) {
  return (
    <div
      className={`grid grid-cols-2 gap-2 sm:gap-4 ${columnClasses[columns]} ${className}`}
    >
      {children}
    </div>
  );
}
