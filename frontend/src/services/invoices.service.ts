
import { apiRequest } from "@/lib/api";

import type {
  InvoiceFilters,
  InvoiceResponse,
  InvoicesResponse,
  CreateInvoicePayload,
  UpdateInvoicePayload,
  CancelInvoicePayload,
  AvailableOrdersResponse,
} from "@/types/invoice";

interface InvoiceActionResponse {
  success: boolean;
  message: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const invoicesService = {
  async getAll(
    filters: InvoiceFilters = {}
  ): Promise<InvoicesResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    if (filters.branch_id && filters.branch_id !== "all") {
      params.set("branch_id", String(filters.branch_id));
    }

    if (filters.date_from) {
      params.set("date_from", filters.date_from);
    }

    if (filters.date_to) {
      params.set("date_to", filters.date_to);
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 10));

    return apiRequest<InvoicesResponse>(
      `/api/v1/invoices?${params.toString()}`
    );
  },

  async getById(id: number): Promise<InvoiceResponse> {
    return apiRequest<InvoiceResponse>(
      `/api/v1/invoices/${id}`
    );
  },


async getByOrderId(orderId: number): Promise<InvoiceResponse> {
  return apiRequest<InvoiceResponse>(
    `/api/v1/invoices/by-order/${orderId}`
  );
},


  async getPdf(id: number): Promise<Blob> {
    if (!API_URL) {
      throw new Error("API URL is not configured.");
    }

    const response = await fetch(
      `${API_URL}/api/v1/invoices/${id}/pdf`,
      {
        method: "GET",
        headers: {
          Accept: "application/pdf",
        },
        credentials: "include",
      }
    );

    if (!response.ok) {
      const data = await response.json().catch(() => null);

      throw new Error(
        data?.message || "تعذر تحميل ملف الفاتورة PDF."
      );
    }

    return response.blob();
  },

  async create(
    payload: CreateInvoicePayload
  ): Promise<InvoiceResponse> {
    return apiRequest<InvoiceResponse>(
      "/api/v1/invoices",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async getAvailableOrders(
    filters: {
      search?: string;
      branch_id?: number;
      per_page?: number;
    } = {}
  ): Promise<AvailableOrdersResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.branch_id) {
      params.set("branch_id", String(filters.branch_id));
    }

    params.set("per_page", String(filters.per_page ?? 10));

    return apiRequest<AvailableOrdersResponse>(
      `/api/v1/invoices/available-orders?${params.toString()}`
    );
  },

  async update(
    id: number,
    payload: UpdateInvoicePayload
  ): Promise<InvoiceResponse> {
    return apiRequest<InvoiceResponse>(
      `/api/v1/invoices/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  async delete(id: number): Promise<InvoiceActionResponse> {
    return apiRequest<InvoiceActionResponse>(
      `/api/v1/invoices/${id}`,
      {
        method: "DELETE",
      }
    );
  },

  async cancel(
    id: number,
    payload: CancelInvoicePayload
  ): Promise<InvoiceResponse> {
    return apiRequest<InvoiceResponse>(
      `/api/v1/invoices/${id}/cancel`,
      {
        method: "POST",
        body: payload,
      }
    );
  },
};
