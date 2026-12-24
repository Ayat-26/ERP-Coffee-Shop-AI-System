
"use client";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  variant?: "danger" | "primary";
}

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "تأكيد العملية",
  message,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  loading = false,
  variant = "danger",
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      closeOnOverlayClick={!loading}
    >
      <div className="space-y-6">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              variant === "danger"
                ? "bg-danger-light text-danger"
                : "bg-primary-light text-primary"
            }`}
          >
            {variant === "danger" ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path
                  d="M12 8v4m0 4h.01M10.3 3.8 2.8 17a2 2 0 0 0 1.75 3h14.9a2 2 0 0 0 1.75-3l-7.5-13.2a2 2 0 0 0-3.4 0Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <span className="text-lg">?</span>
            )}
          </div>

          <p className="pt-1 text-sm leading-7 text-text-secondary">
            {message}
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button
            type="button"
            variant="filter"
            onClick={onClose}
            disabled={loading}
            className="!h-10 !rounded-lg !px-4 !font-medium"
          >
            {cancelLabel}
          </Button>

         
<Button
  type="button"
  variant={variant === "danger" ? "danger" : "primary"}
  onClick={onConfirm}
  loading={loading}
  disabled={loading}
  className="!h-10 !rounded-lg !px-4"
>
  {loading ? "جارٍ التنفيذ..." : confirmLabel}
</Button>

        </div>
      </div>
    </Modal>
  );
}
