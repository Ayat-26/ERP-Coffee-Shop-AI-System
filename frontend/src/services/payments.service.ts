import { apiRequest } from "@/lib/api";

import type {
  PaymentFilters,
  PaymentResponse,
  PaymentsResponse,
} from "@/types/payment";

export const paymentsService = {
  async getAll(
    filters: PaymentFilters = {}
  ): Promise<PaymentsResponse> {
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
      filters.payment_method &&
      filters.payment_method !== "all"
    ) {
      params.set("payment_method", filters.payment_method);
    }

    if (
      filters.status &&
      filters.status !== "all"
    ) {
      params.set("status", filters.status);
    }

    if (filters.date_from) {
      params.set("date_from", filters.date_from);
    }

    if (filters.date_to) {
      params.set("date_to", filters.date_to);
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 15));

    return apiRequest<PaymentsResponse>(
      `/api/v1/payments?${params.toString()}`
    );
  },

  async getById(id: number): Promise<PaymentResponse> {
    return apiRequest<PaymentResponse>(
      `/api/v1/payments/${id}`
    );
  },
};