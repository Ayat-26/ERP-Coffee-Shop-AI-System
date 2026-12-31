
"use client";

import { useEffect, useState } from "react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { branchService } from "@/services/branch.service";

import type {
  CustomerFeedbackPayload,
  CustomerFeedbackSentiment,
} from "@/types/customer";
import type { Branch } from "@/types/branch";

interface CustomerFeedbackFormProps {
  values: CustomerFeedbackPayload;
  onChange: (values: CustomerFeedbackPayload) => void;
  submitting?: boolean;
}

const sentimentOptions = [
  { value: "POSITIVE", label: "إيجابي" },
  { value: "NEGATIVE", label: "سلبي" },
  { value: "NEUTRAL", label: "محايد" },
  { value: "MIXED", label: "مختلط" },
];

export default function CustomerFeedbackForm({
  values,
  onChange,
  submitting = false,
}: CustomerFeedbackFormProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadBranches() {
      setBranchesLoading(true);

      try {
        const response = await branchService.getAvailableForTransactions();

        if (mounted) {
          setBranches(response.data.items ?? []);
        }
      } catch {
        if (mounted) {
          setBranches([]);
        }
      } finally {
        if (mounted) {
          setBranchesLoading(false);
        }
      }
    }

    loadBranches();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          id="feedback-customer-id"
          name="customer_id"
          label="رقم العميل"
          type="number"
          value={values.customer_id?.toString() ?? ""}
          onChange={(event) =>
            onChange({
              ...values,
              customer_id: event.target.value
                ? Number(event.target.value)
                : null,
            })
          }
          placeholder="أدخل رقم العميل (اختياري)"
          disabled={submitting}
        />

        <Select
          id="feedback-branch-id"
          name="branch_id"
          label="الفرع"
          value={values.branch_id?.toString() ?? ""}
          onChange={(event) =>
            onChange({
              ...values,
              branch_id: event.target.value
                ? Number(event.target.value)
                : null,
            })
          }
          options={branches.map((branch) => ({
            value: String(branch.branch_id),
            label: branch.branch_name,
          }))}
          placeholder="اختر الفرع"
          disabled={submitting || branchesLoading}
        />

        <Select
          id="feedback-rating"
          name="rating"
          label="التقييم"
          value={values.rating?.toString() ?? ""}
          onChange={(event) =>
            onChange({
              ...values,
              rating: event.target.value
                ? Number(event.target.value)
                : null,
            })
          }
          options={[
            { value: "5", label: "5 - ممتاز" },
            { value: "4", label: "4 - جيد جدًا" },
            { value: "3", label: "3 - جيد" },
            { value: "2", label: "2 - مقبول" },
            { value: "1", label: "1 - ضعيف" },
          ]}
          placeholder="اختر التقييم"
          disabled={submitting}
        />

        <Select
          id="feedback-sentiment"
          name="sentiment"
          label="تحليل المشاعر"
          value={values.sentiment ?? ""}
          onChange={(event) =>
            onChange({
              ...values,
              sentiment: event.target.value
                ? (event.target.value as CustomerFeedbackSentiment)
                : null,
            })
          }
          options={sentimentOptions}
          placeholder="اختر نوع المشاعر"
          disabled={submitting}
        />
      </div>

      <div>
        <label
          htmlFor="feedback-comment"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          تعليق العميل
        </label>

        <textarea
          id="feedback-comment"
          name="comment"
          value={values.comment ?? ""}
          onChange={(event) =>
            onChange({
              ...values,
              comment: event.target.value,
            })
          }
          placeholder="اكتب رأي العميل أو ملاحظاته..."
          rows={4}
          disabled={submitting}
          className="w-full rounded-xl bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
    </div>
  );
}
