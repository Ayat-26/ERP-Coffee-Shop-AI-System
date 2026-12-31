
"use client";

import { useCallback, useEffect, useState } from "react";

import { invoicesService } from "@/services/invoices.service";

import type {
  Invoice,
  InvoiceFilters,
  InvoicePagination,
  InvoiceStats,
  CreateInvoicePayload,
  UpdateInvoicePayload,
  CancelInvoicePayload,
} from "@/types/invoice";

const initialPagination: InvoicePagination = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
};

const initialStats: InvoiceStats = {
  total: 0,
  draft: 0,
  issued: 0,
  paid: 0,
  part_paid: 0,
  void: 0,
  total_amount: 0,
};

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [pagination, setPagination] =
    useState<InvoicePagination>(initialPagination);
  const [stats, setStats] = useState<InvoiceStats>(initialStats);

  const [filters, setFilters] = useState<InvoiceFilters>({
    search: "",
    branch_id: "all",
    status: "all",
    date_from: "",
    date_to: "",
    page: 1,
    per_page: 10,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedInvoice, setSelectedInvoice] =
    useState<Invoice | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await invoicesService.getAll(filters);

      setInvoices(response.data.items);
      setPagination(response.data.pagination);
      setStats(response.data.stats);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل الفواتير."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchInvoices();
  }, [fetchInvoices]);

  const updateFilters = (values: Partial<InvoiceFilters>) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const fetchInvoiceDetails = async (id: number) => {
    try {
      setDetailsLoading(true);
      setDetailsError(null);
      setSelectedInvoice(null);

      const response = await invoicesService.getById(id);

      setSelectedInvoice(response.data);
      return response.data;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحميل تفاصيل الفاتورة.";

      setDetailsError(message);
      throw err;
    } finally {
      setDetailsLoading(false);
    }
  };

  const createInvoice = async (payload: CreateInvoicePayload) => {
    try {
      setSubmitting(true);
      const response = await invoicesService.create(payload);
      await fetchInvoices();
      return response.data;
    } finally {
      setSubmitting(false);
    }
  };

  const updateInvoice = async (
    id: number,
    payload: UpdateInvoicePayload
  ) => {
    try {
      setSubmitting(true);
      const response = await invoicesService.update(id, payload);
      await fetchInvoices();

      if (selectedInvoice?.invoice_id === id) {
        setSelectedInvoice(response.data);
      }

      return response.data;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteInvoice = async (id: number) => {
    try {
      setSubmitting(true);
      const response = await invoicesService.delete(id);
      await fetchInvoices();

      if (selectedInvoice?.invoice_id === id) {
        setSelectedInvoice(null);
      }

      return response;
    } finally {
      setSubmitting(false);
    }
  };

  const cancelInvoice = async (
    id: number,
    payload: CancelInvoicePayload
  ) => {
    try {
      setSubmitting(true);
      const response = await invoicesService.cancel(id, payload);
      await fetchInvoices();

      if (selectedInvoice?.invoice_id === id) {
        setSelectedInvoice(response.data);
      }

      return response.data;
    } finally {
      setSubmitting(false);
    }
  };

  const clearSelectedInvoice = () => {
    setSelectedInvoice(null);
    setDetailsError(null);
  };

  return {
    invoices,
    pagination,
    stats,
    filters,
    loading,
    submitting,
    error,
    selectedInvoice,
    detailsLoading,
    detailsError,
    updateFilters,
    refresh: fetchInvoices,
    fetchInvoiceDetails,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    cancelInvoice,
    clearSelectedInvoice,
  };
}
