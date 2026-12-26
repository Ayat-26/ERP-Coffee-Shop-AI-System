import { apiRequest } from "@/lib/api";

import type { PriceListsResponse } from "@/types/price-list";

const BASE_URL = "/api/v1/price-lists";

export const priceListsService = {
  async getAll(): Promise<PriceListsResponse> {
    return apiRequest<PriceListsResponse>(BASE_URL);
  },
};