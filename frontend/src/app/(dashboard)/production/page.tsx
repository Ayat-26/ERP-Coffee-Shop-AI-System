
"use client";

import { useState } from "react";
import { Factory, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";

import ProductionForm from "@/components/dashboard/production/ProductionForm";
import ProductionPreview from "@/components/dashboard/production/ProductionPreview";

import { useProduction } from "@/hooks/useProduction";

import type { ProductionPreviewPayload } from "@/types/production";

export default function ProductionPage() {
  const {
    preview,
    loading,
    error,
    previewProduction,
    resetPreview,
  } = useProduction();

  const [actionError, setActionError] = useState("");

  /**
   * تنفيذ معاينة الإنتاج.
   */
  async function handlePreview(
    payload: ProductionPreviewPayload
  ) {
    setActionError("");

    try {
      await previewProduction(payload);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر احتساب احتياجات الإنتاج."
      );
    }
  }

  /**
   * إعادة ضبط نتيجة المعاينة.
   */
  function handleReset() {
    resetPreview();
    setActionError("");
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="الإنتاج"
        actions={
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="
              inline-flex h-10 items-center gap-2
              rounded-lg border border-border
              bg-surface px-4 text-sm font-medium
              text-text-secondary transition-colors
              hover:bg-surface-secondary
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            <RotateCcw size={16} />
            إعادة ضبط المعاينة
          </button>
        }
      />

      {/* Action Error */}
      {actionError && (
        <div
          role="alert"
          className="
            flex items-start justify-between gap-3
            rounded-lg border border-danger/20
            bg-danger-light px-4 py-3
            text-sm text-danger
          "
        >
          <p>{actionError}</p>

          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="إغلاق رسالة الخطأ"
            className="text-lg leading-none"
          >
            ×
          </button>
        </div>
      )}

      {/* API Error */}
      {error && !actionError && (
        <div
          role="alert"
          className="
            flex flex-wrap items-center justify-between gap-3
            rounded-lg border border-danger/20
            bg-danger-light px-4 py-3
            text-sm text-danger
          "
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setActionError(error)}
            className="font-semibold underline underline-offset-4"
          >
            عرض تفاصيل الخطأ
          </button>
        </div>
      )}

      {/* Production Form */}
      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex items-center gap-3 border-b border-border p-4 sm:p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Factory size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-foreground">
              إعداد عملية الإنتاج
            </h2>

            <p className="mt-1 text-xs text-text-muted">
              حدد المنتج والكمية المطلوبة لحساب احتياجات المواد الخام.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <ProductionForm
            onPreview={handlePreview}
            loading={loading}
          />
        </div>
      </section>

      {/* Production Preview */}
      <section className="space-y-4">
       

        <ProductionPreview data={preview} />
      </section>
    </div>
  );
}
