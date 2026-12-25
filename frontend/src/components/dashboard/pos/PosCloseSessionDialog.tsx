"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import FormDialog from "@/components/dashboard/forms/FormDialog";

interface PosCloseSessionDialogProps {
  open: boolean;
  onClose: () => void;
  loading: boolean;
  onSubmit: (closingCash: number) => Promise<void>;
}

export default function PosCloseSessionDialog({
  open,
  onClose,
  loading,
  onSubmit,
}: PosCloseSessionDialogProps) {
  const [closingCash, setClosingCash] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleClose = () => {
    if (loading) return;

    setClosingCash("");
    setError("");
    setSuccess(false);

    onClose();
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading || success) return;

    setError("");

    const amount = Number(closingCash);

    if (
      closingCash.trim() === "" ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setError("يرجى إدخال قيمة النقدية الفعلية بشكل صحيح.");
      return;
    }

    try {
      await onSubmit(amount);

      // لا تظهر رسالة النجاح إلا بعد نجاح طلب الإغلاق.
      setSuccess(true);
      setError("");
    } catch (err) {
      setSuccess(false);

      setError(
        err instanceof Error
          ? err.message
          : "تعذر إغلاق جلسة نقطة البيع."
      );
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      title="إغلاق جلسة نقطة البيع"
      description="أدخل إجمالي النقدية الموجودة فعلياً في درج الصندوق قبل إغلاق الجلسة."
      loading={loading}
      disabled={loading || success}
      submitLabel="تأكيد إغلاق الجلسة"
      cancelLabel={success ? "إغلاق النافذة" : "العودة"}
      loadingLabel="جارٍ إغلاق الجلسة..."
      showSubmit={!success}
      size="md"
    >
      <div className="space-y-4" dir="rtl">
        {success ? (
          <div
            className="rounded-xl border border-green-200 bg-green-50 p-5 text-center"
            role="status"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-8 w-8 text-green-700"
                aria-hidden="true"
              >
                <path
                  d="M5 12.5L9.5 17L19 7.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <p className="mt-3 text-base font-bold text-green-800">
              تم إغلاق جلسة نقطة البيع بنجاح
            </p>

            <p className="mt-2 text-sm text-green-700">
              تم إرسال مبلغ النقدية الفعلية وحفظ عملية الإغلاق.
            </p>

            <p className="mt-3 text-sm font-semibold text-green-800">
              النقدية عند الإغلاق: {Number(closingCash).toLocaleString("en-US")} ر.ي
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-900">
                تنبيه قبل الإغلاق
              </p>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                تأكد من عدّ النقدية الموجودة في درج الصندوق فعلياً.
                لا تدخل إجمالي المبيعات، بل الرصيد النقدي الموجود في الدرج.
              </p>
            </div>

            <div>
              <label
                htmlFor="pos-closing-cash"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                النقدية الفعلية عند الإغلاق (ر.ي)
              </label>

              <input
                id="pos-closing-cash"
                type="number"
                min="0"
                step="0.0001"
                value={closingCash}
                onChange={(event) => setClosingCash(event.target.value)}
                placeholder="أدخل المبلغ الفعلي"
                disabled={loading || success}
                className="h-12 w-full rounded-lg border border-gray-200 px-3 text-lg font-semibold tabular-nums outline-none transition focus:border-border-focus focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </>
        )}
      </div>
    </FormDialog>
  );
}