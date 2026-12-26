// frontend/src/components/dashboard/shared/PageHeader.tsx
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  actions?: ReactNode;
}

export default function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-bold text-foreground">{title}</h1>
      
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}