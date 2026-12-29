
import { apiRequest } from "@/lib/api";

import type {
  ReservationFilters,
  ReservationPayload,
  ReservationsResponse,
  ReservationResponse,
  ReservationDeleteResponse,
  ReservationCustomerOption,
  ReservationCustomersResponse,
} from "@/types/reservation";

export const reservationService = {
  async getAll(
    filters: ReservationFilters
  ): Promise<ReservationsResponse> {
    const params = new URLSearchParams();

    if (filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.branch_id) {
      params.set("branch_id", filters.branch_id);
    }

    if (filters.status) {
      params.set("status", filters.status);
    }

    if (filters.date_from) {
      params.set("date_from", filters.date_from);
    }

    if (filters.date_to) {
      params.set("date_to", filters.date_to);
    }

    params.set("page", String(filters.page));
    params.set("per_page", String(filters.per_page));

    return apiRequest<ReservationsResponse>(
      `/api/v1/reservations?${params.toString()}`
    );
  },

  async getCustomers(
  search = ""
): Promise<ReservationCustomersResponse> {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  params.set("per_page", "100");

  return apiRequest<ReservationCustomersResponse>(
    `/api/v1/reservations/customers?${params.toString()}`
  );
},

  async getById(id: number): Promise<ReservationResponse> {
    return apiRequest<ReservationResponse>(
      `/api/v1/reservations/${id}`
    );
  },

  async create(
    payload: ReservationPayload
  ): Promise<ReservationResponse> {
    return apiRequest<ReservationResponse>(
      "/api/v1/reservations",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async update(
    id: number,
    payload: ReservationPayload
  ): Promise<ReservationResponse> {
    return apiRequest<ReservationResponse>(
      `/api/v1/reservations/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  async delete(
    id: number
  ): Promise<ReservationDeleteResponse> {
    return apiRequest<ReservationDeleteResponse>(
      `/api/v1/reservations/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
