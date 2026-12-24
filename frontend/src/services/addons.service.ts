
import { apiRequest } from "@/lib/api";

import type {
  Addon,
  AddonFilters,
  AddonPayload,
  AddonResponse,
  AddonsResponse,
  DeleteAddonResponse,
} from "@/types/addon";

export const addonsService = {
  /**
   * جلب إضافات الشركة مع البحث والتصفية والترقيم.
   */
  async getAll(
    filters: AddonFilters = {}
  ): Promise<AddonsResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 10));

    return apiRequest<AddonsResponse>(
      `/api/v1/product-addons?${params.toString()}`
    );
  },

  /**
   * جلب إضافة واحدة.
   */
  async getById(id: number): Promise<AddonResponse> {
    return apiRequest<AddonResponse>(
      `/api/v1/product-addons/${id}`
    );
  },

  /**
   * إنشاء إضافة جديدة.
   */
  async create(
    payload: AddonPayload
  ): Promise<AddonResponse> {
    return apiRequest<AddonResponse>(
      "/api/v1/product-addons",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  /**
   * تحديث إضافة.
   */
  async update(
    id: number,
    payload: Partial<AddonPayload>
  ): Promise<AddonResponse> {
    return apiRequest<AddonResponse>(
      `/api/v1/product-addons/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  /**
   * حذف إضافة.
   */
  async delete(
    id: number
  ): Promise<DeleteAddonResponse> {
    return apiRequest<DeleteAddonResponse>(
      `/api/v1/product-addons/${id}`,
      {
        method: "DELETE",
      }
    );
  },

  /**
   * جلب إضافات منتج محدد.
   */
  async getProductAddons(productId: number) {
    return apiRequest<{
      status: string;
      message: string;
      data: Addon[];
    }>(
      `/api/v1/products/${productId}/addons`
    );
  },

  /**
   * ربط إضافات بمنتج.
   */
  async attachToProduct(
    productId: number,
    addonIds: number[]
  ) {
    return apiRequest(
      `/api/v1/products/${productId}/addons`,
      {
        method: "POST",
        body: {
          addon_ids: addonIds,
        },
      }
    );
  },

  /**
   * فك ارتباط إضافة بمنتج.
   */
  async detachFromProduct(
    productId: number,
    addonId: number
  ): Promise<DeleteAddonResponse> {
    return apiRequest<DeleteAddonResponse>(
      `/api/v1/products/${productId}/addons/${addonId}`,
      {
        method: "DELETE",
      }
    );
  },
};
