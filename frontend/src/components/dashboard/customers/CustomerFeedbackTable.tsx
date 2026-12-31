
"use client";

import { Eye, Pencil, Trash2, Star } from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type {
  CustomerFeedback,
  CustomerFeedbackSentiment,
} from "@/types/customer";

interface CustomerFeedbackTableProps {
  feedback: CustomerFeedback[];
  loading: boolean;
  onView: (item: CustomerFeedback) => void;
  onEdit: (item: CustomerFeedback) => void;
  onDelete: (item: CustomerFeedback) => void;
  submitting?: boolean;
}

const sentimentLabels: Record<CustomerFeedbackSentiment, string> = {
  POSITIVE: "إيجابي",
  NEGATIVE: "سلبي",
  NEUTRAL: "محايد",
  MIXED: "مختلط",
};

const sentimentVariants: Record<
  CustomerFeedbackSentiment,
  "success" | "danger" | "neutral" | "warning"
> = {
  POSITIVE: "success",
  NEGATIVE: "danger",
  NEUTRAL: "neutral",
  MIXED: "warning",
};

export default function CustomerFeedbackTable({
  feedback,
  loading,
  onView,
  onEdit,
  onDelete,
  submitting = false,
}: CustomerFeedbackTableProps) {
  const columns = [
    {
      key: "comment",
      title: "رأي العميل",
      render: (item: CustomerFeedback) => (
        <div className="min-w-0 max-w-[260px]">
          <p className="truncate font-medium text-foreground">
            {item.comment || "بدون تعليق"}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            {item.customer?.full_name || "عميل غير محدد"}
          </p>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (item: CustomerFeedback) => (
        <span>{item.branch?.branch_name || "—"}</span>
      ),
    },
    {
      key: "rating",
      title: "التقييم",
      align: "center" as const,
      render: (item: CustomerFeedback) => (
        <span className="inline-flex items-center justify-center gap-1 font-semibold text-warning">
          <Star size={15} fill="currentColor" />
          <span className="text-foreground">
            {item.rating ?? "—"}
          </span>
          <span className="text-xs text-text-muted">/ 5</span>
        </span>
      ),
    },
    {
      key: "sentiment",
      title: "تحليل المشاعر",
      render: (item: CustomerFeedback) =>
        item.sentiment ? (
          <StatusBadge
            label={sentimentLabels[item.sentiment]}
            variant={sentimentVariants[item.sentiment]}
          />
        ) : (
          <StatusBadge label="غير محلل" variant="neutral" />
        ),
    },
    {
      key: "created_at",
      title: "تاريخ الرأي",
      render: (item: CustomerFeedback) => (
        <span className="whitespace-nowrap text-text-secondary">
          {item.created_at
            ? new Date(item.created_at).toLocaleDateString("ar")
            : "—"}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={feedback}
      getRowKey={(item) => item.feedback_id}
      loading={loading}
      emptyTitle="لا توجد آراء للعملاء"
      emptyDescription="لم يتم تسجيل أي آراء أو تقييمات حتى الآن."
      actions={(item) => (
        <TableActions
          actions={[
            {
              label: "عرض الرأي",
              icon: <Eye size={16} />,
              onClick: () => onView(item),
              disabled: submitting,
            },
            {
              label: "تعديل الرأي",
              icon: <Pencil size={16} />,
              onClick: () => onEdit(item),
              disabled: submitting,
            },
            {
              label: "حذف الرأي",
              icon: <Trash2 size={16} />,
              onClick: () => onDelete(item),
              disabled: submitting,
              variant: "danger",
            },
          ]}
        />
      )}
    />
  );
}
