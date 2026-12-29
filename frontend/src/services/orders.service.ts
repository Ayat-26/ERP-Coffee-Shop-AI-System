import { apiRequest } from "@/lib/api";

import type {
  OrderFilters,
  OrderResponse,
  OrdersResponse,
} from "@/types/order";

export const ordersService = {
  async getAll(
    filters: OrderFilters = {}
  ): Promise<OrdersResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (
      filters.branch_id &&
      filters.branch_id !== "all"
    ) {
      params.set("branch_id", String(filters.branch_id));
    }

    if (
      filters.status &&
      filters.status !== "all"
    ) {
      params.set("status", filters.status);
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 15));

    return apiRequest<OrdersResponse>(
      `/api/v1/pos/orders?${params.toString()}`
    );
  },

  async getById(id: number): Promise<OrderResponse> {
    return apiRequest<OrderResponse>(
      `/api/v1/pos/orders/${id}`
    );
  },
};
