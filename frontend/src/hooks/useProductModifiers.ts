"use client";

import { useCallback, useEffect, useState } from "react";

import { productModifiersService } from "@/services/product-modifiers.service";

import type {
  ProductModifiersData,
  ProductModifierFilters,
  ProductModifierPayload,
  ProductModifierUpdatePayload,
  ProductModifierOptionPayload,
} from "@/types/product-modifier";

const initialData: ProductModifiersData = {
  items: [],
  pagination: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  },
  stats: {
    total: 0,
    active: 0,
    inactive: 0,
    required: 0,
  },
};

export function useProductModifiers() {
  const [data, setData] =
    useState<ProductModifiersData>(initialData);

  const [filters, setFilters] =
    useState<ProductModifierFilters>({
      search: "",
      status: "all",
      page: 1,
      per_page: 10,
    });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /**
   * تحميل معدّلات المنتجات.
   */
  const fetchModifiers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response =
        await productModifiersService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل معدّلات المنتجات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchModifiers();
  }, [fetchModifiers]);

  /**
   * تحديث الفلاتر.
   */
  const updateFilters = (
    values: Partial<ProductModifierFilters>
  ) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  /**
   * إنشاء معدّل جديد.
   */
  const createModifier = async (
    payload: ProductModifierPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response =
        await productModifiersService.create(payload);

      await fetchModifiers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء معدّل المنتج.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * تحديث البيانات الأساسية للمعدّل.
   */
  const updateModifier = async (
    id: number,
    payload: ProductModifierUpdatePayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response =
        await productModifiersService.update(id, payload);

      await fetchModifiers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحديث معدّل المنتج.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * حذف معدّل.
   */
  const deleteModifier = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response =
        await productModifiersService.delete(id);

      await fetchModifiers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف معدّل المنتج.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * إضافة خيار إلى معدّل.
   */
  const createOption = async (
    modifierId: number,
    payload: ProductModifierOptionPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response =
        await productModifiersService.createOption(
          modifierId,
          payload
        );

      await fetchModifiers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إضافة خيار المعدّل.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * تحديث خيار تابع لمعدّل.
   */
  const updateOption = async (
    modifierId: number,
    optionId: number,
    payload: ProductModifierOptionPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response =
        await productModifiersService.updateOption(
          modifierId,
          optionId,
          payload
        );

      await fetchModifiers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحديث خيار المعدّل.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * حذف خيار من معدّل.
   */
  const deleteOption = async (
    modifierId: number,
    optionId: number
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response =
        await productModifiersService.deleteOption(
          modifierId,
          optionId
        );

      await fetchModifiers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف خيار المعدّل.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    modifiers: data.items,
    pagination: data.pagination,
    stats: data.stats,

    filters,
    loading,
    error,
    submitting,

    updateFilters,
    refresh: fetchModifiers,

    createModifier,
    updateModifier,
    deleteModifier,

    createOption,
    updateOption,
    deleteOption,
  };
}