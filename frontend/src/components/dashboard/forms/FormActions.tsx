
"use client";

import type { ReactNode } from "react";
import Button from "@/components/ui/Button";

interface FormActionsProps {
  onCancel?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  loadingLabel?: string;
  showSubmit?: boolean;
  children?: ReactNode;
  align?: "start" | "end" | "between";
}

export default function FormActions({
  onCancel,
  submitLabel = "حفظ",
  cancelLabel = "إلغاء",
  loading = false,
  disabled = false,
  loadingLabel = "جارٍ الحفظ...",
  showSubmit = true,
  children,
  align = "end",
}: FormActionsProps) {
  const alignment = {
    start: "justify-start",
    end: "justify-end",
    between: "justify-between",
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-3 ${alignment[align]}`}
    >
      {children}

      <div className="flex items-center gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="filter"
            onClick={onCancel}
            disabled={loading}
            className="!h-10 !rounded-lg !px-5 !font-medium"
          >
            {cancelLabel}
          </Button>
        )}

        {showSubmit && (
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={disabled}
            className="!h-10 !rounded-lg !px-5 !font-semibold"
          >
            {loading ? loadingLabel : submitLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
