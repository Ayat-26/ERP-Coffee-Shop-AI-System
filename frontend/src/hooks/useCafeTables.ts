"use client";

import { useCallback, useEffect, useState } from "react";

import { cafeTablesService } from "@/services/cafe-tables.service";

import type {
  CafeTablesData,
  CafeTableFilters,
  CafeTablePayload,
} from "@/types/cafe-table";

const initialData: CafeTablesData = {
  items: [],
  pagination: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  },
  stats: {
    total: 0,
    available: 0,
    occupied: 0,
    reserved: 0,
    out_of_service: 0,
  },
};

const initialFilters: CafeTableFilters = {
  search: "",
  branch_id: "",
  status: "",
  page: 1,
  per_page: 10,
};

export default function useCafeTables() {
  const [data, setData] = useState<CafeTablesData>(initialData);
  const [filters, setFilters] =
    useState<CafeTableFilters>(initialFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCafeTables = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await cafeTablesService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل طاولات المقهى."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchCafeTables();
  }, [fetchCafeTables]);

  const updateFilters = (
    values: Partial<CafeTableFilters>
  ) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const createCafeTable = async (
    payload: CafeTablePayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await cafeTablesService.create(payload);

      await fetchCafeTables();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء الطاولة.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateCafeTable = async (
    id: number,
    payload: CafeTablePayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await cafeTablesService.update(id, payload);

      await fetchCafeTables();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تعديل بيانات الطاولة.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCafeTable = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await cafeTablesService.delete(id);

      await fetchCafeTables();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف الطاولة.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    tables: data.items,
    pagination: data.pagination,
    stats: data.stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh: fetchCafeTables,
    createCafeTable,
    updateCafeTable,
    deleteCafeTable,
  };
}