import { apiRequest } from "@/lib/api";

import type {
  WorkShift,
  WorkShiftDeleteResponse,
  WorkShiftFilters,
  WorkShiftPayload,
  WorkShiftResponse,
  WorkShiftsResponse,
} from "@/types/work-shift";

export const workShiftsService = {
  async getAll(
    filters: Partial<WorkShiftFilters> = {}
  ): Promise<WorkShiftsResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.branch_id) {
      params.set("branch_id", filters.branch_id);
    }

    if (filters.status) {
      params.set("status", filters.status);
    }

    if (filters.page) {
      params.set("page", String(filters.page));
    }

    if (filters.per_page) {
      params.set("per_page", String(filters.per_page));
    }

    const query = params.toString();

    return apiRequest<WorkShiftsResponse>(
      `/api/v1/work-shifts${query ? `?${query}` : ""}`
    );
  },

  async getById(id: number): Promise<WorkShiftResponse> {
    return apiRequest<WorkShiftResponse>(
      `/api/v1/work-shifts/${id}`
    );
  },

async create(
  payload: WorkShiftPayload
): Promise<WorkShiftResponse> {
  return apiRequest<WorkShiftResponse>(
    "/api/v1/work-shifts",
    {
      method: "POST",
      body: payload,
    }
  );
},

async update(
  id: number,
  payload: Partial<WorkShiftPayload>
): Promise<WorkShiftResponse> {
  return apiRequest<WorkShiftResponse>(
    `/api/v1/work-shifts/${id}`,
    {
      method: "PUT",
      body: payload,
    }
  );
},

  async toggleStatus(id: number): Promise<WorkShiftResponse> {
    return apiRequest<WorkShiftResponse>(
      `/api/v1/work-shifts/${id}/toggle-status`,
      {
        method: "PATCH",
      }
    );
  },

  async delete(id: number): Promise<WorkShiftDeleteResponse> {
    return apiRequest<WorkShiftDeleteResponse>(
      `/api/v1/work-shifts/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};