import { apiRequest } from "@/lib/api";

import type { BranchesResponse } from "@/types/branch";

export const branchService = {
  async getAvailableForTransactions(): Promise<BranchesResponse> {
    return apiRequest<BranchesResponse>(
      "/api/v1/branches/available-for-transactions"
    );
  },
};