
"use client";

import { useEffect, useState } from "react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import CustomerFeedbackForm from "./CustomerFeedbackForm";

import type {
  CustomerFeedback,
  CustomerFeedbackPayload,
} from "@/types/customer";

interface CustomerFeedbackDialogProps {
  open: boolean;
  onClose: () => void;
  feedback?: CustomerFeedback | null;
  submitting?: boolean;
  onSubmit: (values: CustomerFeedbackPayload) => Promise<void>;
}

const emptyValues: CustomerFeedbackPayload = {
  customer_id: null,
  branch_id: null,
  rating: null,
  comment: "",
  sentiment: null,
};

export default function CustomerFeedbackDialog({
  open,
  onClose,
  feedback,
  submitting = false,
  onSubmit,
}: CustomerFeedbackDialogProps) {
  const [values, setValues] =
    useState<CustomerFeedbackPayload>(emptyValues);

  useEffect(() => {
    if (feedback) {
      setValues({
        customer_id: feedback.customer_id,
        branch_id: feedback.branch_id,
        rating: feedback.rating,
        comment: feedback.comment ?? "",
        sentiment: feedback.sentiment,
        sentiment_score:
          feedback.sentiment_score === null
            ? null
            : Number(feedback.sentiment_score),
        analyzed_at: feedback.analyzed_at,
      });
    } else {
      setValues({ ...emptyValues });
    }
  }, [feedback, open]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={feedback ? "تعديل رأي العميل" : "إضافة رأي عميل"}
      loading={submitting}
      submitLabel={feedback ? "حفظ التعديلات" : "إضافة الرأي"}
      loadingLabel="جارٍ الحفظ..."
      size="lg"
    >
      <CustomerFeedbackForm
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}
