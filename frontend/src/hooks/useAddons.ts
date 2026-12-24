
"use client";

import { useCallback, useEffect, useState } from "react";

import { addonsService } from "@/services/addons.service";

import type {
  AddonsData,
  AddonFilters,
  AddonPayload,
} from "@/types/addon";

const initialData: AddonsData = {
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
  },
};

export function useAddons() {
  const [data, setData] = useState<AddonsData>(initialData);

  const [filters, setFilters] = useState<AddonFilters>({
    search: "",
    status: "all",
    page: 1,
    per_page: 10,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchAddons = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await addonsService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل الإضافات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchAddons();
  }, [fetchAddons]);

  const updateFilters = (values: Partial<AddonFilters>) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const createAddon = async (payload: AddonPayload) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await addonsService.create(payload);

      await fetchAddons();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء الإضافة.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateAddon = async (
    id: number,
    payload: AddonPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await addonsService.update(id, payload);

      await fetchAddons();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحديث الإضافة.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteAddon = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await addonsService.delete(id);

      await fetchAddons();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف الإضافة.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    addons: data.items,
    pagination: data.pagination,
    stats: data.stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh: fetchAddons,
    createAddon,
    updateAddon,
    deleteAddon,
  };
}
