"use client";

import { useCallback, useEffect, useState } from "react";

import { ordersService } from "@/services/orders.service";

import type {
  Order,
  OrderFilters,
  OrderPagination,
} from "@/types/order";

const initialPagination: OrderPagination = {
  current_page: 1,
  last_page: 1,
  per_page: 15,
  total: 0,
  from: null,
  to: null,
};

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] =
    useState<OrderPagination>(initialPagination);

  const [filters, setFilters] = useState<OrderFilters>({
    search: "",
    branch_id: "all",
    status: "all",
    page: 1,
    per_page: 15,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(
    null
  );

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await ordersService.getAll(filters);

      setOrders(response.data.data);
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
          : "تعذر تحميل الطلبات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const updateFilters = (values: Partial<OrderFilters>) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const fetchOrderDetails = async (id: number) => {
    try {
      setDetailsLoading(true);
      setDetailsError(null);
      setSelectedOrder(null);

      const response = await ordersService.getById(id);

      setSelectedOrder(response.data);
      return response.data;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحميل تفاصيل الطلب.";

      setDetailsError(message);
      throw err;
    } finally {
      setDetailsLoading(false);
    }
  };

  const clearSelectedOrder = () => {
    setSelectedOrder(null);
    setDetailsError(null);
  };

  return {
    orders,
    pagination,
    filters,
    loading,
    error,

    selectedOrder,
    detailsLoading,
    detailsError,

    updateFilters,
    refresh: fetchOrders,
    fetchOrderDetails,
    clearSelectedOrder,
  };
}
