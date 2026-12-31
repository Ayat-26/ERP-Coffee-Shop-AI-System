
"use client";

import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type {
  CustomerFeedback,
  CustomerFeedbackSentiment,
} from "@/types/customer";

interface CustomerFeedbackDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  feedback: CustomerFeedback | null;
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

export default function CustomerFeedbackDetailsDialog({
  open,
  onClose,
  feedback,
}: CustomerFeedbackDetailsDialogProps) {
  if (!feedback) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تفاصيل رأي العميل"
      size="lg"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-text-secondary">اسم العميل</p>
            <p className="mt-1 font-medium text-foreground">
              {feedback.customer?.full_name || "عميل غير محدد"}
            </p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">رقم العميل</p>
            <p className="mt-1 font-medium text-foreground">
              {feedback.customer?.customer_no || "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">رقم الهاتف</p>
            <p className="mt-1 font-medium text-foreground">
              {feedback.customer?.phone || "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">الفرع</p>
            <p className="mt-1 font-medium text-foreground">
              {feedback.branch?.branch_name || "—"}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-background p-4">
          <p className="mb-2 text-sm text-text-secondary">تعليق العميل</p>
          <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
            {feedback.comment || "لا يوجد تعليق"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-text-secondary">التقييم</p>
            <p className="mt-1 font-semibold text-foreground">
              {feedback.rating !== null
                ? `${feedback.rating} من 5`
                : "بدون تقييم"}
            </p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">تحليل المشاعر</p>
            <div className="mt-2">
              {feedback.sentiment ? (
                <StatusBadge
                  label={sentimentLabels[feedback.sentiment]}
                  variant={sentimentVariants[feedback.sentiment]}
                />
              ) : (
                <StatusBadge label="غير محلل" variant="neutral" />
              )}
            </div>
          </div>

          <div>
            <p className="text-sm text-text-secondary">درجة تحليل المشاعر</p>
            <p className="mt-1 font-medium text-foreground">
              {feedback.sentiment_score ?? "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">تاريخ التحليل</p>
            <p className="mt-1 font-medium text-foreground">
              {feedback.analyzed_at
                ? new Date(feedback.analyzed_at).toLocaleString("ar")
                : "—"}
            </p>
          </div>

          <div>
            <p className="text-sm text-text-secondary">تاريخ تسجيل الرأي</p>
            <p className="mt-1 font-medium text-foreground">
              {new Date(feedback.created_at).toLocaleString("ar")}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
