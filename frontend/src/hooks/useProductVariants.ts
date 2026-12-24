
"use client";

import { useCallback, useEffect, useState } from "react";

import { productVariantsService } from "@/services/product-variants.service";

import type {
  ProductVariant,
  ProductVariantFilters,
  ProductVariantPagination,
  ProductVariantPayload,
} from "@/types/product-variant";

const initialPagination: ProductVariantPagination = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
};

export default function useProductVariants(productId: number) {
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [pagination, setPagination] =
    useState<ProductVariantPagination>(initialPagination);

  const [filters, setFilters] = useState<ProductVariantFilters>({
    search: "",
    status: "all",
    page: 1,
    per_page: 10,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVariants = useCallback(async () => {
    if (!productId || Number.isNaN(productId)) {
      setError("رقم المنتج غير صحيح.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await productVariantsService.getAll(
        productId,
        filters
      );

      setVariants(response.data.items);
      setPagination(response.data.pagination);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر جلب متغيرات المنتج.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [productId, filters]);

  useEffect(() => {
    void fetchVariants();
  }, [fetchVariants]);

  const updateFilters = (newFilters: Partial<ProductVariantFilters>) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
    }));
  };

  const createVariant = async (payload: ProductVariantPayload) => {
    try {
      setSubmitting(true);
      setError(null);

      await productVariantsService.create(productId, payload);

      await fetchVariants();

      return true;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء المتغير.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateVariant = async (
    variantId: number,
    payload: ProductVariantPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      await productVariantsService.update(
        productId,
        variantId,
        payload
      );

      await fetchVariants();

      return true;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحديث المتغير.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteVariant = async (variantId: number) => {
    try {
      setSubmitting(true);
      setError(null);

      await productVariantsService.delete(productId, variantId);

      await fetchVariants();

      return true;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف المتغير.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

return {
  variants,
  pagination,
  filters,
  loading,
  error,
  submitting,
  updateFilters,
  refresh: fetchVariants,
  createVariant,
  updateVariant,
  deleteVariant,
};
}
