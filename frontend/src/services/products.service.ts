
import { apiRequest } from "@/lib/api";

import type {
  DeleteProductResponse,
  ProductCategoriesResponse,
  ProductFilters,
  ProductPayload,
  ProductResponse,
  ProductsResponse,
} from "@/types/product";

export const productsService = {
  /**
   * جلب المنتجات مع البحث والتصفية والترقيم.
   */
  async getAll(
    filters: ProductFilters = {}
  ): Promise<ProductsResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    if (
      filters.product_kind &&
      filters.product_kind !== "all"
    ) {
      params.set("product_kind", filters.product_kind);
    }

    if (
      filters.category_id !== undefined &&
      filters.category_id !== "all"
    ) {
      params.set("category_id", String(filters.category_id));
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 10));

    return apiRequest<ProductsResponse>(
      `/api/v1/products?${params.toString()}`
    );
  },

  /**
   * جلب التصنيفات المتاحة لاختيار تصنيف المنتج.
   */
  async getCategories(): Promise<ProductCategoriesResponse> {
    return apiRequest<ProductCategoriesResponse>(
      "/api/v1/products/categories"
    );
  },

  /**
   * جلب منتج واحد.
   */
  async getById(id: number): Promise<ProductResponse> {
    return apiRequest<ProductResponse>(
      `/api/v1/products/${id}`
    );
  },

  /**
   * إنشاء منتج.
   */
  async create(
    payload: ProductPayload
  ): Promise<ProductResponse> {
    return apiRequest<ProductResponse>(
      "/api/v1/products",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  /**
   * تحديث منتج.
   */
  async update(
    id: number,
    payload: ProductPayload
  ): Promise<ProductResponse> {
    return apiRequest<ProductResponse>(
      `/api/v1/products/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  /**
   * حذف منتج.
   */
  async delete(
    id: number
  ): Promise<DeleteProductResponse> {
    return apiRequest<DeleteProductResponse>(
      `/api/v1/products/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
