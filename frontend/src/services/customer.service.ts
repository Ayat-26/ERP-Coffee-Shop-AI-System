
import { apiRequest } from "@/lib/api";

import type {
  CustomerFilters,
  CustomerPayload,
  CustomerListResponse,
  CustomerResponse,
  CustomerDeleteResponse,
  CustomerAddressPayload,
  CustomerAddressListResponse,
  CustomerAddressResponse,
  CustomerFeedbackFilters,
  CustomerFeedbackPayload,
  CustomerFeedbackListResponse,
  CustomerFeedbackResponse,
} from "@/types/customer";

export const customerService = {
  // =========================
  // Customers
  // =========================

  async getAll(
    filters: CustomerFilters
  ): Promise<CustomerListResponse> {
    const params = new URLSearchParams();

    if (filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.customer_type) {
      params.set("customer_type", filters.customer_type);
    }

    if (filters.is_active !== "") {
      params.set("is_active", filters.is_active);
    }

    params.set("page", String(filters.page));
    params.set("per_page", String(filters.per_page));

    return apiRequest<CustomerListResponse>(
      `/api/v1/customers?${params.toString()}`
    );
  },

  async getById(id: number): Promise<CustomerResponse> {
    return apiRequest<CustomerResponse>(
      `/api/v1/customers/${id}`
    );
  },

  async create(
    payload: CustomerPayload
  ): Promise<CustomerResponse> {
    return apiRequest<CustomerResponse>(
      "/api/v1/customers",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async update(
    id: number,
    payload: Partial<CustomerPayload>
  ): Promise<CustomerResponse> {
    return apiRequest<CustomerResponse>(
      `/api/v1/customers/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  async delete(id: number): Promise<CustomerDeleteResponse> {
    return apiRequest<CustomerDeleteResponse>(
      `/api/v1/customers/${id}`,
      {
        method: "DELETE",
      }
    );
  },

  // =========================
  // Customer Addresses
  // =========================

  async getAddresses(
    customerId: number
  ): Promise<CustomerAddressListResponse> {
    return apiRequest<CustomerAddressListResponse>(
      `/api/v1/customers/${customerId}/addresses`
    );
  },

  async createAddress(
    customerId: number,
    payload: CustomerAddressPayload
  ): Promise<CustomerAddressResponse> {
    return apiRequest<CustomerAddressResponse>(
      `/api/v1/customers/${customerId}/addresses`,
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async updateAddress(
    customerId: number,
    addressId: number,
    payload: Partial<CustomerAddressPayload>
  ): Promise<CustomerAddressResponse> {
    return apiRequest<CustomerAddressResponse>(
      `/api/v1/customers/${customerId}/addresses/${addressId}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  async deleteAddress(
    customerId: number,
    addressId: number
  ): Promise<{ status: boolean; message: string; data: null }> {
    return apiRequest(
      `/api/v1/customers/${customerId}/addresses/${addressId}`,
      {
        method: "DELETE",
      }
    );
  },

  // =========================
  // Customer Feedback
  // =========================

  async getFeedback(
    filters: CustomerFeedbackFilters
  ): Promise<CustomerFeedbackListResponse> {
    const params = new URLSearchParams();

    if (filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.rating !== "") {
      params.set("rating", String(filters.rating));
    }

    if (filters.sentiment) {
      params.set("sentiment", filters.sentiment);
    }

    if (filters.branch_id) {
      params.set("branch_id", filters.branch_id);
    }

    params.set("page", String(filters.page));
    params.set("per_page", String(filters.per_page));

    return apiRequest<CustomerFeedbackListResponse>(
      `/api/v1/customer-feedback?${params.toString()}`
    );
  },

  async getFeedbackById(
    id: number
  ): Promise<CustomerFeedbackResponse> {
    return apiRequest<CustomerFeedbackResponse>(
      `/api/v1/customer-feedback/${id}`
    );
  },

  async createFeedback(
    payload: CustomerFeedbackPayload
  ): Promise<CustomerFeedbackResponse> {
    return apiRequest<CustomerFeedbackResponse>(
      "/api/v1/customer-feedback",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async updateFeedback(
    id: number,
    payload: Partial<CustomerFeedbackPayload>
  ): Promise<CustomerFeedbackResponse> {
    return apiRequest<CustomerFeedbackResponse>(
      `/api/v1/customer-feedback/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  async deleteFeedback(
    id: number
  ): Promise<{ status: boolean; message: string; data: null }> {
    return apiRequest(
      `/api/v1/customer-feedback/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
