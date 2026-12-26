
import { apiRequest } from "@/lib/api";

import type {
  PosTerminal,
  PosTerminalListResponse,
} from "@/types/pos";

import type {
  PosTerminalApiResponse,
  PosTerminalDeleteResponse,
  PosTerminalPayload,
  CashRegistersResponse,
} from "@/types/pos-terminal";

interface PosTerminalListOptions {
  branch_id?: number;
  is_active?: boolean;
  per_page?: number;
  page?: number;
}

export const posTerminalService = {
  async getAll(
    options: PosTerminalListOptions = {},
  ): Promise<PosTerminalListResponse> {
    const params = new URLSearchParams();

    if (options.branch_id) {
      params.set("branch_id", String(options.branch_id));
    }

    if (options.is_active !== undefined) {
      params.set("is_active", String(options.is_active));
    }

    if (options.per_page) {
      params.set("per_page", String(options.per_page));
    }

    if (options.page) {
      params.set("page", String(options.page));
    }

    const query = params.toString();

    return apiRequest<PosTerminalListResponse>(
      `/api/v1/pos/terminals${query ? `?${query}` : ""}`,
    );
  },

  async getCashRegisters(
    branchId: number,
  ): Promise<CashRegistersResponse> {
    return apiRequest<CashRegistersResponse>(
      `/api/v1/pos/terminals/cash-registers?branch_id=${branchId}`,
    );
  },

  async getById(
    terminalId: number,
  ): Promise<PosTerminalApiResponse> {
    return apiRequest<PosTerminalApiResponse>(
      `/api/v1/pos/terminals/${terminalId}`,
    );
  },

  async create(
    payload: PosTerminalPayload,
  ): Promise<PosTerminalApiResponse> {
    return apiRequest<PosTerminalApiResponse>(
      "/api/v1/pos/terminals",
      {
        method: "POST",
        body: payload,
      },
    );
  },

  async update(
    terminalId: number,
    payload: PosTerminalPayload,
  ): Promise<PosTerminalApiResponse> {
    return apiRequest<PosTerminalApiResponse>(
      `/api/v1/pos/terminals/${terminalId}`,
      {
        method: "PUT",
        body: payload,
      },
    );
  },

  async toggleStatus(
    terminalId: number,
  ): Promise<PosTerminalApiResponse> {
    return apiRequest<PosTerminalApiResponse>(
      `/api/v1/pos/terminals/${terminalId}/toggle-status`,
      {
        method: "PATCH",
      },
    );
  },

  async delete(
    terminalId: number,
  ): Promise<PosTerminalDeleteResponse> {
    return apiRequest<PosTerminalDeleteResponse>(
      `/api/v1/pos/terminals/${terminalId}`,
      {
        method: "DELETE",
      },
    );
  },
};

export type { PosTerminal };
