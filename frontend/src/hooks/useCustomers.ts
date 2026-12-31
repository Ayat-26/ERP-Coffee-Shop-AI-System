
"use client";

import { useCallback, useEffect, useState } from "react";

import { customerService } from "@/services/customer.service";

import type {
  CustomersData,
  CustomerFilters,
  CustomerPayload,
} from "@/types/customer";

const initialData: CustomersData = {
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
    individual: 0,
    corporate: 0,
  },
};

const initialFilters: CustomerFilters = {
  search: "",
  customer_type: "",
  is_active: "",
  page: 1,
  per_page: 10,
};

export default function useCustomers() {
  const [data, setData] = useState<CustomersData>(initialData);
  const [filters, setFilters] =
    useState<CustomerFilters>(initialFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await customerService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل العملاء."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  const updateFilters = (
    values: Partial<CustomerFilters>
  ) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const createCustomer = async (payload: CustomerPayload) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await customerService.create(payload);

      await fetchCustomers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء العميل.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateCustomer = async (
    id: number,
    payload: Partial<CustomerPayload>
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await customerService.update(id, payload);

      await fetchCustomers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تعديل بيانات العميل.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCustomer = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await customerService.delete(id);

      await fetchCustomers();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف العميل.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    customers: data.items,
    pagination: data.pagination,
    stats: data.stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh: fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
}
