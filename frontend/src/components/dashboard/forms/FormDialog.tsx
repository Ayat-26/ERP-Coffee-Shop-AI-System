
"use client";

import type { FormEvent, ReactNode } from "react";
import Modal from "@/components/ui/Modal";
import FormActions from "./FormActions";

interface FormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  title: string;
  description?: string;
  children: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string;
  showSubmit?: boolean;
  size?: "sm" | "md" | "lg" | "xl" | "full";
}

export default function FormDialog({
  open,
  onClose,
  onSubmit,
  title,
  description,
  children,
  loading = false,
  disabled = false,
  submitLabel = "حفظ",
  cancelLabel = "إلغاء",
  loadingLabel = "جارٍ الحفظ...",
  showSubmit = true,
  size = "md",
}: FormDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size={size}
      closeOnOverlayClick={!loading}
    >
      <form onSubmit={onSubmit} className="space-y-6">
        <fieldset
          disabled={loading}
          className="min-w-0 space-y-5"
        >
          {children}
        </fieldset>

        <div className="border-t border-border pt-5">
          <FormActions
            onCancel={onClose}
            submitLabel={submitLabel}
            cancelLabel={cancelLabel}
            loading={loading}
            disabled={disabled}
            loadingLabel={loadingLabel}
            showSubmit={showSubmit}
          />
        </div>
      </form>
    </Modal>
  );
}
