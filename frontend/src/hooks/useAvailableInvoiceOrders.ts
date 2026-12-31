
"use client";

import { useCallback, useEffect, useState } from "react";

import { invoicesService } from "@/services/invoices.service";

import type {
  InvoiceOrder,
  InvoicePagination,
} from "@/types/invoice";

const initialPagination: InvoicePagination = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
};

export function useAvailableInvoiceOrders() {
  const [orders, setOrders] = useState<InvoiceOrder[]>([]);
  const [pagination, setPagination] =
    useState<InvoicePagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [branchId, setBranchId] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response =
        await invoicesService.getAvailableOrders({
          search,
          branch_id: branchId,
          per_page: 10,
        });

      setOrders(response.data.items);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل الطلبات المتاحة للفوترة."
      );
    } finally {
      setLoading(false);
    }
  }, [search, branchId]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    pagination,
    search,
    setSearch,
    branchId,
    setBranchId,
    loading,
    error,
    refresh: fetchOrders,
  };
}
