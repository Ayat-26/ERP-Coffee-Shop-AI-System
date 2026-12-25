import { apiRequest } from "@/lib/api";

import type {
  PosProductsResponse,
  PosCreateOrderPayload,
  PosOrderResponse,
  PosPaymentPayload,
  PosPaymentResponse,
  PosStatusResponse,
  PosOrder,
} from "@/types/pos";

export const posService = {
  async getProducts(
    branchId: number,
    search?: string,
    categoryId?: number,
    page: number = 1
  ): Promise<PosProductsResponse> {
    const params = new URLSearchParams();

    params.set("branch_id", String(branchId));
    params.set("page", String(page));
    params.set("per_page", "50");

    if (search) {
      params.set("search", search);
    }

    if (categoryId !== undefined) {
      params.set("category_id", String(categoryId));
    }

    return apiRequest<PosProductsResponse>(
      `/api/v1/pos/products?${params.toString()}`
    );
  },

  async createOrder(
    payload: PosCreateOrderPayload
  ): Promise<PosOrderResponse> {
    return apiRequest<PosOrderResponse>(
      "/api/v1/pos/orders",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async payOrder(
    orderId: number,
    payload: PosPaymentPayload
  ): Promise<PosPaymentResponse> {
    return apiRequest<PosPaymentResponse>(
      `/api/v1/pos/orders/${orderId}/payments`,
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async updateOrderStatus(
    orderId: number,
    status: "CONFIRMED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED"
  ): Promise<PosStatusResponse> {
    return apiRequest<PosStatusResponse>(
      `/api/v1/pos/orders/${orderId}/status`,
      {
        method: "PATCH",
        body: { status },
      }
    );
  },

  async getOrder(orderId: number): Promise<{
    status: string;
    message: string;
    data: PosOrder;
  }> {
    return apiRequest(
      `/api/v1/pos/orders/${orderId}`
    );
  },
};
