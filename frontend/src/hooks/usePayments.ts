"use client";

import { useCallback, useEffect, useState } from "react";

import { paymentsService } from "@/services/payments.service";

import type {
  Payment,
  PaymentFilters,
  PaymentPagination,
} from "@/types/payment";

const initialPagination: PaymentPagination = {
  current_page: 1,
  last_page: 1,
  per_page: 15,
  total: 0,
  from: null,
  to: null,
};

export function usePayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pagination, setPagination] =
    useState<PaymentPagination>(initialPagination);

  const [filters, setFilters] = useState<PaymentFilters>({
    search: "",
    branch_id: "all",
    payment_method: "all",
    status: "all",
    date_from: "",
    date_to: "",
    page: 1,
    per_page: 15,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(
    null
  );

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await paymentsService.getAll(filters);

      setPayments(response.data.data);

      setPagination({
        current_page: response.data.current_page,
        last_page: response.data.last_page,
        per_page: response.data.per_page,
        total: response.data.total,
        from: response.data.from,
        to: response.data.to,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل المدفوعات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchPayments();
  }, [fetchPayments]);

  const updateFilters = (values: Partial<PaymentFilters>) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const fetchPaymentDetails = async (id: number) => {
    try {
      setDetailsLoading(true);
      setDetailsError(null);
      setSelectedPayment(null);

      const response = await paymentsService.getById(id);

      setSelectedPayment(response.data);
      return response.data;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحميل تفاصيل الدفعة.";

      setDetailsError(message);
      throw err;
    } finally {
      setDetailsLoading(false);
    }
  };

  const clearSelectedPayment = () => {
    setSelectedPayment(null);
    setDetailsError(null);
  };

  return {
    payments,
    pagination,
    filters,
    loading,
    error,

    selectedPayment,
    detailsLoading,
    detailsError,

    updateFilters,
    refresh: fetchPayments,
    fetchPaymentDetails,
    clearSelectedPayment,
  };
}