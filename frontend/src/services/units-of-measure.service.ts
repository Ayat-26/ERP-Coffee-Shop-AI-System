
import { apiRequest } from "@/lib/api";

import type { IngredientUnit } from "@/types/ingredient";

/**
 * استجابة API الخاصة بوحدات القياس.
 */
export interface UnitsOfMeasureResponse {
  status: string;
  message: string;
  data: IngredientUnit[];
}

/**
 * خدمة وحدات القياس.
 */
export const unitsOfMeasureService = {
  /**
   * جلب وحدات القياس التابعة للشركة الحالية.
   */
  async getAll(): Promise<UnitsOfMeasureResponse> {
    return apiRequest<UnitsOfMeasureResponse>(
      "/api/v1/units-of-measure",
      {
        method: "GET",
      }
    );
  },
};
