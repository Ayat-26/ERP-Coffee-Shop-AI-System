import { apiRequest } from "@/lib/api";

import type { WarehousesResponse } from "@/types/warehouse";

export const warehouseService = {
  async getAll(branchId: number): Promise<WarehousesResponse> {
    return apiRequest<WarehousesResponse>(
      `/api/v1/warehouses?branch_id=${branchId}`
    );
  },
};