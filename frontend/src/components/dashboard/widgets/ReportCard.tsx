// frontend/src/components/dashboard/widgets/ReportCard.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface ReportCardProps {
  title: string;
  description: string;
  href: string;
}

export default function ReportCard({
  title,
  description,
  href,
}: ReportCardProps) {
  return (
    <Link
      href={href}
      className="group block rounded-xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:border-primary hover:shadow-[var(--shadow-dropdown)]"
    >
      <h3 className="text-sm font-bold text-foreground group-hover:text-primary">
        {title}
      </h3>
      <p className="mt-1.5 text-xs text-text-secondary">{description}</p>
      <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary">
        عرض التقرير
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
      </div>
    </Link>
  );
}