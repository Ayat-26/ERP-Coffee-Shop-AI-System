
"use client";

import { useCallback, useEffect, useState } from "react";

import { categoriesService } from "@/services/categories.service";

import type {
  CategoriesData,
  CategoryFilters,
  CategoryPayload,
} from "@/types/category";

const initialData: CategoriesData = {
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
    main: 0,
    sub: 0,
  },
};

export function useCategories() {
  const [data, setData] = useState<CategoriesData>(initialData);

  const [filters, setFilters] = useState<CategoryFilters>({
    search: "",
    status: "all",
    parent: "all",
    page: 1,
    per_page: 10,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await categoriesService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل تصنيفات المنتجات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const updateFilters = (
    values: Partial<CategoryFilters>
  ) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const createCategory = async (
    payload: CategoryPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await categoriesService.create(payload);

      await fetchCategories();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء التصنيف.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateCategory = async (
    id: number,
    payload: CategoryPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await categoriesService.update(
        id,
        payload
      );

      await fetchCategories();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحديث التصنيف.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCategory = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await categoriesService.delete(id);

      await fetchCategories();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف التصنيف.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    categories: data.items,
    pagination: data.pagination,
    stats: data.stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
