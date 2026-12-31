
"use client";

import { useCallback, useEffect, useState } from "react";

import { customerService } from "@/services/customer.service";

import type {
  CustomerFeedbackData,
  CustomerFeedbackFilters,
  CustomerFeedbackPayload,
} from "@/types/customer";

const initialData: CustomerFeedbackData = {
  items: [],
  pagination: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  },
  stats: {
    total: 0,
    average_rating: 0,
    positive: 0,
    negative: 0,
    neutral: 0,
    mixed: 0,
  },
};

const initialFilters: CustomerFeedbackFilters = {
  search: "",
  rating: "",
  sentiment: "",
  branch_id: "",
  page: 1,
  per_page: 10,
};

export default function useCustomerFeedback() {
  const [data, setData] =
    useState<CustomerFeedbackData>(initialData);

  const [filters, setFilters] =
    useState<CustomerFeedbackFilters>(initialFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchFeedback = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await customerService.getFeedback(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل آراء العملاء."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchFeedback();
  }, [fetchFeedback]);

  const updateFilters = (
    values: Partial<CustomerFeedbackFilters>
  ) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const createFeedback = async (
    payload: CustomerFeedbackPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await customerService.createFeedback(payload);

      await fetchFeedback();

      return response;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر إضافة رأي العميل."
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateFeedback = async (
    id: number,
    payload: Partial<CustomerFeedbackPayload>
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await customerService.updateFeedback(
        id,
        payload
      );

      await fetchFeedback();

      return response;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تعديل رأي العميل."
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteFeedback = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await customerService.deleteFeedback(id);

      await fetchFeedback();

      return response;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر حذف رأي العميل."
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    feedback: data.items,
    pagination: data.pagination,
    stats: data.stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh: fetchFeedback,
    createFeedback,
    updateFeedback,
    deleteFeedback,
  };
}
