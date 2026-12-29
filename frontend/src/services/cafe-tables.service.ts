import { apiRequest } from "@/lib/api";

import type {
  CafeTableFilters,
  CafeTablePayload,
  CafeTablesResponse,
  CafeTableResponse,
  CafeTableDeleteResponse,
} from "@/types/cafe-table";

export const cafeTablesService = {
  async getAll(
    filters: CafeTableFilters
  ): Promise<CafeTablesResponse> {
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

    params.set("page", String(filters.page));
    params.set("per_page", String(filters.per_page));

    return apiRequest<CafeTablesResponse>(
      `/api/v1/cafe-tables?${params.toString()}`
    );
  },

  async getById(id: number): Promise<CafeTableResponse> {
    return apiRequest<CafeTableResponse>(
      `/api/v1/cafe-tables/${id}`
    );
  },

  async create(
    payload: CafeTablePayload
  ): Promise<CafeTableResponse> {
    return apiRequest<CafeTableResponse>(
      "/api/v1/cafe-tables",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async update(
    id: number,
    payload: CafeTablePayload
  ): Promise<CafeTableResponse> {
    return apiRequest<CafeTableResponse>(
      `/api/v1/cafe-tables/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  async delete(
    id: number
  ): Promise<CafeTableDeleteResponse> {
    return apiRequest<CafeTableDeleteResponse>(
      `/api/v1/cafe-tables/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};