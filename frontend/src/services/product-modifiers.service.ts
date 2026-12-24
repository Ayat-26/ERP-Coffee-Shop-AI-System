import { apiRequest } from "@/lib/api";

import type {
  DeleteProductModifierResponse,
  ProductModifierFilters,
  ProductModifierOptionPayload,
  ProductModifierOptionResponse,
  ProductModifierPayload,
  ProductModifierResponse,
  ProductModifierUpdatePayload,
  ProductModifiersResponse,
} from "@/types/product-modifier";

export const productModifiersService = {
  /**
   * جلب معدّلات المنتجات مع البحث والتصفية والترقيم.
   */
  async getAll(
    filters: ProductModifierFilters = {}
  ): Promise<ProductModifiersResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 10));

    return apiRequest<ProductModifiersResponse>(
      `/api/v1/product-modifiers?${params.toString()}`
    );
  },

  /**
   * جلب معدّل واحد مع خياراته.
   */
  async getById(id: number): Promise<ProductModifierResponse> {
    return apiRequest<ProductModifierResponse>(
      `/api/v1/product-modifiers/${id}`
    );
  },

  /**
   * إنشاء معدّل جديد مع خياراته الاختيارية.
   */
  async create(
    payload: ProductModifierPayload
  ): Promise<ProductModifierResponse> {
    return apiRequest<ProductModifierResponse>(
      "/api/v1/product-modifiers",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  /**
   * تحديث البيانات الأساسية للمعدّل.
   */
  async update(
    id: number,
    payload: ProductModifierUpdatePayload
  ): Promise<ProductModifierResponse> {
    return apiRequest<ProductModifierResponse>(
      `/api/v1/product-modifiers/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  /**
   * حذف معدّل.
   */
  async delete(
    id: number
  ): Promise<DeleteProductModifierResponse> {
    return apiRequest<DeleteProductModifierResponse>(
      `/api/v1/product-modifiers/${id}`,
      {
        method: "DELETE",
      }
    );
  },

  /**
   * إضافة خيار إلى معدّل.
   */
  async createOption(
    modifierId: number,
    payload: ProductModifierOptionPayload
  ): Promise<ProductModifierOptionResponse> {
    return apiRequest<ProductModifierOptionResponse>(
      `/api/v1/product-modifiers/${modifierId}/options`,
      {
        method: "POST",
        body: payload,
      }
    );
  },

  /**
   * تحديث خيار تابع لمعدّل.
   */
  async updateOption(
    modifierId: number,
    optionId: number,
    payload: ProductModifierOptionPayload
  ): Promise<ProductModifierOptionResponse> {
    return apiRequest<ProductModifierOptionResponse>(
      `/api/v1/product-modifiers/${modifierId}/options/${optionId}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  /**
   * حذف خيار من معدّل.
   */
  async deleteOption(
    modifierId: number,
    optionId: number
  ): Promise<DeleteProductModifierResponse> {
    return apiRequest<DeleteProductModifierResponse>(
      `/api/v1/product-modifiers/${modifierId}/options/${optionId}`,
      {
        method: "DELETE",
      }
    );
  },

  /**
   * ربط معدّل أو عدة معدّلات بمنتج.
   */
  async attachToProduct(
    productId: number,
    modifierIds: number[]
  ) {
    return apiRequest(
      `/api/v1/products/${productId}/modifiers`,
      {
        method: "POST",
        body: {
          modifier_ids: modifierIds,
        },
      }
    );
  },

  /**
   * إزالة ربط معدّل بمنتج.
   */
  async detachFromProduct(
    productId: number,
    modifierId: number
  ): Promise<DeleteProductModifierResponse> {
    return apiRequest<DeleteProductModifierResponse>(
      `/api/v1/products/${productId}/modifiers/${modifierId}`,
      {
        method: "DELETE",
      }
    );
  },
};