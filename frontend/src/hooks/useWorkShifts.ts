"use client";

import { useCallback, useEffect, useState } from "react";

import { workShiftsService } from "@/services/work-shifts.service";

import type {
  WorkShift,
  WorkShiftFilters,
  WorkShiftPayload,
  WorkShiftsData,
} from "@/types/work-shift";

const initialData: WorkShiftsData = {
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

const initialFilters: WorkShiftFilters = {
  search: "",
  branch_id: "",
  status: "",
  page: 1,
  per_page: 10,
};

export default function useWorkShifts() {
  const [data, setData] = useState<WorkShiftsData>(initialData);
  const [filters, setFilters] =
    useState<WorkShiftFilters>(initialFilters);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchWorkShifts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await workShiftsService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل قوالب الورديات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchWorkShifts();
  }, [fetchWorkShifts]);

  const updateFilters = useCallback(
    (newFilters: Partial<WorkShiftFilters>) => {
      setFilters((current) => ({
        ...current,
        ...newFilters,
      }));
    },
    []
  );

  const createWorkShift = async (payload: WorkShiftPayload) => {
    try {
      setSubmitting(true);
      setError("");

      await workShiftsService.create(payload);

      await fetchWorkShifts();

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر إنشاء قالب الوردية."
      );

      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const updateWorkShift = async (
    id: number,
    payload: Partial<WorkShiftPayload>
  ) => {
    try {
      setSubmitting(true);
      setError("");

      await workShiftsService.update(id, payload);

      await fetchWorkShifts();

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحديث قالب الوردية."
      );

      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const toggleWorkShiftStatus = async (id: number) => {
    try {
      setSubmitting(true);
      setError("");

      await workShiftsService.toggleStatus(id);

      await fetchWorkShifts();

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة قالب الوردية."
      );

      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteWorkShift = async (id: number) => {
    try {
      setSubmitting(true);
      setError("");

      await workShiftsService.delete(id);

      await fetchWorkShifts();

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر حذف قالب الوردية."
      );

      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const getWorkShiftById = async (
    id: number
  ): Promise<WorkShift | null> => {
    try {
      setError("");

      const response = await workShiftsService.getById(id);

      return response.data;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل بيانات الوردية."
      );

      return null;
    }
  };

  return {
    data,
    filters,
    loading,
    submitting,
    error,
    updateFilters,
    fetchWorkShifts,
    createWorkShift,
    updateWorkShift,
    toggleWorkShiftStatus,
    deleteWorkShift,
    getWorkShiftById,
  };
}