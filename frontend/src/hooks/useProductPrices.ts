
"use client";

import { useCallback, useEffect, useState } from "react";

import { productPricesService } from "@/services/product-prices.service";

import type {
  ProductPrice,
  ProductPriceFilters,
  ProductPricePayload,
  ProductPriceUpdatePayload,
} from "@/types/product-price";

export default function useProductPrices(variantId: number) {
  const [prices, setPrices] = useState<ProductPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<ProductPriceFilters>({
    variant_id: variantId,
    page: 1,
    per_page: 100,
  });

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 100,
    total: 0,
  });

  const fetchPrices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await productPricesService.getAll({
        ...filters,
        variant_id: variantId,
      });

      setPrices(response.data.items);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء جلب أسعار المتغير.",
      );
    } finally {
      setLoading(false);
    }
  }, [filters, variantId]);

  useEffect(() => {
    void fetchPrices();
  }, [fetchPrices]);

  const updateFilters = useCallback(
    (newFilters: Partial<ProductPriceFilters>) => {
      setFilters((current) => ({
        ...current,
        ...newFilters,
        variant_id: variantId,
      }));
    },
    [variantId],
  );

  const createPrice = async (payload: ProductPricePayload) => {
    try {
      setSubmitting(true);
      setError(null);

      await productPricesService.create({
        ...payload,
        variant_id: variantId,
      });

      await fetchPrices();
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء إضافة السعر.",
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const updatePrice = async (
    id: number,
    payload: ProductPriceUpdatePayload,
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      await productPricesService.update(id, payload);

      await fetchPrices();
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تعديل السعر.",
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deletePrice = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      await productPricesService.delete(id);

      await fetchPrices();
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء حذف السعر.",
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    prices,
    pagination,
    filters,
    loading,
    submitting,
    error,
    updateFilters,
    refresh: fetchPrices,
    createPrice,
    updatePrice,
    deletePrice,
  };
}
