
import { apiRequest } from "@/lib/api";

import type {
  ProductionPreviewPayload,
  ProductionPreviewResponse,
} from "@/types/production";

export const productionService = {
  async preview(
    payload: ProductionPreviewPayload
  ): Promise<ProductionPreviewResponse> {
    return apiRequest<ProductionPreviewResponse>(
      "/api/v1/production/preview",
      {
        method: "POST",
        body: payload,
      }
    );
  },
};
