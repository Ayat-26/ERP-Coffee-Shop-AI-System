import { apiRequest } from "@/lib/api";

import type {
  ProductionPreviewPayload,
  ProductionPreviewResponse,
  ProductionWorkOrderPayload,
  ProductionWorkOrderResponse,
  ProductionWorkOrdersResponse,
} from "@/types/production";

export const productionService = {
  /**
   * معاينة احتياجات الإنتاج.
   */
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

  /**
   * إنشاء أمر إنتاج جديد بحالة DRAFT.
   */
  async createWorkOrder(
    payload: ProductionWorkOrderPayload
  ): Promise<ProductionWorkOrderResponse> {
    return apiRequest<ProductionWorkOrderResponse>(
      "/api/v1/production/work-orders",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  /**
   * جلب قائمة أوامر الإنتاج.
   */
  async getWorkOrders(
    page = 1
  ): Promise<ProductionWorkOrdersResponse> {
    return apiRequest<ProductionWorkOrdersResponse>(
      `/api/v1/production/work-orders?page=${page}`,
      {
        method: "GET",
      }
    );
  },

/**
 * اعتماد أمر إنتاج.
 */
async approveWorkOrder(
  workOrderId: number
): Promise<ProductionWorkOrderResponse> {
  return apiRequest<ProductionWorkOrderResponse>(
    `/api/v1/production/work-orders/${workOrderId}/approve`,
    {
      method: "PATCH",
    }
  );
},

};
