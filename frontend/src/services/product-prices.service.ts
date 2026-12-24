
import { apiRequest } from "@/lib/api";

import type {
  ProductPriceDeleteResponse,
  ProductPriceFilters,
  ProductPricePayload,
  ProductPriceResponse,
  ProductPriceUpdatePayload,
  ProductPricesResponse,
} from "@/types/product-price";

const BASE_URL = "/api/v1/product-prices";

export const productPricesService = {
  /**
   * جلب أسعار المنتجات.
   */
  async getAll(
    filters: ProductPriceFilters = {},
  ): Promise<ProductPricesResponse> {
    const params = new URLSearchParams();

    if (filters.price_list_id) {
      params.set("price_list_id", String(filters.price_list_id));
    }

    if (filters.variant_id) {
      params.set("variant_id", String(filters.variant_id));
    }

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.page) {
      params.set("page", String(filters.page));
    }

    if (filters.per_page) {
      params.set("per_page", String(filters.per_page));
    }

    const query = params.toString();

    return apiRequest<ProductPricesResponse>(
      query ? `${BASE_URL}?${query}` : BASE_URL,
    );
  },

  /**
   * جلب سعر محدد.
   */
  async getById(id: number): Promise<ProductPriceResponse> {
    return apiRequest<ProductPriceResponse>(`${BASE_URL}/${id}`);
  },

  /**
   * إضافة سعر جديد.
   */
  async create(
    payload: ProductPricePayload,
  ): Promise<ProductPriceResponse> {
    return apiRequest<ProductPriceResponse>(BASE_URL, {
      method: "POST",
      body: payload,
    });
  },

  /**
   * تحديث سعر.
   */
  async update(
    id: number,
    payload: ProductPriceUpdatePayload,
  ): Promise<ProductPriceResponse> {
    return apiRequest<ProductPriceResponse>(`${BASE_URL}/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  /**
   * حذف سعر.
   */
  async delete(id: number): Promise<ProductPriceDeleteResponse> {
    return apiRequest<ProductPriceDeleteResponse>(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
  },
};
