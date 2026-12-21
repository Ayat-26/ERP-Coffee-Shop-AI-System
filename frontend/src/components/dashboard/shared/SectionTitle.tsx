// frontend/src/components/dashboard/shared/SectionTitle.tsx
import type { ReactNode } from "react";

interface SectionTitleProps {
  title: string;
  action?: ReactNode;
}

export default function SectionTitle({ title, action }: SectionTitleProps) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      {action}
    </div>
  );
}