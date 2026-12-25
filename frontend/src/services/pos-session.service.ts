import { apiRequest } from "@/lib/api";

import type {
  PosSession,
  PosSessionListResponse,
  PosSessionResponse,
} from "@/types/pos";

export interface CreatePosSessionPayload {
  terminal_id: number;
  shift_id?: number | null;
  opening_cash: number;
}

export interface ClosePosSessionPayload {
  closing_cash: number;
}

export const posSessionService = {
  async getAll(filters?: {
    branch_id?: number;
    terminal_id?: number;
    status?: "OPEN" | "CLOSED";
    per_page?: number;
  }): Promise<PosSessionListResponse> {
    const params = new URLSearchParams();

    if (filters?.branch_id) {
      params.set("branch_id", String(filters.branch_id));
    }

    if (filters?.terminal_id) {
      params.set("terminal_id", String(filters.terminal_id));
    }

    if (filters?.status) {
      params.set("status", filters.status);
    }

    params.set("per_page", String(filters?.per_page ?? 100));

    return apiRequest<PosSessionListResponse>(
      `/api/v1/pos/sessions?${params.toString()}`
    );
  },

  async create(
    payload: CreatePosSessionPayload
  ): Promise<PosSessionResponse> {
    return apiRequest<PosSessionResponse>(
      "/api/v1/pos/sessions",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  async close(
    sessionId: number,
    payload: ClosePosSessionPayload
  ): Promise<PosSessionResponse> {
    return apiRequest<PosSessionResponse>(
      `/api/v1/pos/sessions/${sessionId}/close`,
      {
        method: "PATCH",
        body: payload,
      }
    );
  },
};