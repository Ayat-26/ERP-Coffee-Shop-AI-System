
"use client";

import { useCallback, useState } from "react";

import { productionService } from "@/services/production.service";

import type {
  ProductionPreviewData,
  ProductionPreviewPayload,
} from "@/types/production";

export function useProduction() {
  const [preview, setPreview] =
    useState<ProductionPreviewData | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * معاينة احتياجات الإنتاج.
   */
  const previewProduction = useCallback(
    async (payload: ProductionPreviewPayload) => {
      setLoading(true);
      setError(null);
      setPreview(null);

      try {
        const response = await productionService.preview(payload);

        setPreview(response.data);

        return response.data;
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء احتساب احتياجات الإنتاج.";

        setError(message);

        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /**
   * مسح نتيجة المعاينة والأخطاء.
   */
  const resetPreview = useCallback(() => {
    setPreview(null);
    setError(null);
  }, []);

  return {
    preview,
    loading,
    error,
    previewProduction,
    resetPreview,
  };
}
