
import { apiRequest } from "@/lib/api";

import type {
  ProductVariantDeleteResponse,
  ProductVariantFilters,
  ProductVariantPayload,
  ProductVariantResponse,
  ProductVariantsResponse,
} from "@/types/product-variant";

export const productVariantsService = {
  /**
   * جلب متغيرات منتج محدد.
   */
  async getAll(
    productId: number,
    filters: ProductVariantFilters = {}
  ): Promise<ProductVariantsResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 10));

    return apiRequest<ProductVariantsResponse>(
      `/api/v1/products/${productId}/variants?${params.toString()}`
    );
  },

  /**
   * جلب متغير محدد.
   */
  async getById(
    productId: number,
    variantId: number
  ): Promise<ProductVariantResponse> {
    return apiRequest<ProductVariantResponse>(
      `/api/v1/products/${productId}/variants/${variantId}`
    );
  },

  /**
   * إنشاء متغير جديد.
   */
  async create(
    productId: number,
    payload: ProductVariantPayload
  ): Promise<ProductVariantResponse> {
    return apiRequest<ProductVariantResponse>(
      `/api/v1/products/${productId}/variants`,
      {
        method: "POST",
        body: payload,
      }
    );
  },

  /**
   * تحديث متغير.
   */
  async update(
    productId: number,
    variantId: number,
    payload: ProductVariantPayload
  ): Promise<ProductVariantResponse> {
    return apiRequest<ProductVariantResponse>(
      `/api/v1/products/${productId}/variants/${variantId}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  /**
   * حذف متغير.
   */
  async delete(
    productId: number,
    variantId: number
  ): Promise<ProductVariantDeleteResponse> {
    return apiRequest<ProductVariantDeleteResponse>(
      `/api/v1/products/${productId}/variants/${variantId}`,
      {
        method: "DELETE",
      }
    );
  },
};
