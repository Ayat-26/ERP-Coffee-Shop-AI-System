
import { apiRequest } from "@/lib/api";

import type {
  CategoriesResponse,
  CategoryFilters,
  CategoryListResponse,
  CategoryPayload,
  CategoryResponse,
  DeleteCategoryResponse,
} from "@/types/category";

export const categoriesService = {
  /**
   * جلب التصنيفات مع البحث والتصفية والترقيم.
   */
  async getAll(
    filters: CategoryFilters = {}
  ): Promise<CategoriesResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    if (filters.parent && filters.parent !== "all") {
      params.set("parent", filters.parent);
    }

    params.set("page", String(filters.page ?? 1));
    params.set("per_page", String(filters.per_page ?? 10));

    const query = params.toString();

    return apiRequest<CategoriesResponse>(
      `/api/v1/product-categories?${query}`
    );
  },

  /**
   * جلب التصنيفات الرئيسية.
   */
  async getParents(): Promise<CategoryListResponse> {
    return apiRequest<CategoryListResponse>(
      "/api/v1/product-categories/parents"
    );
  },

  /**
   * جلب تصنيف واحد.
   */
  async getById(id: number): Promise<CategoryResponse> {
    return apiRequest<CategoryResponse>(
      `/api/v1/product-categories/${id}`
    );
  },

  /**
   * إنشاء تصنيف.
   */
  async create(
    payload: CategoryPayload
  ): Promise<CategoryResponse> {
    return apiRequest<CategoryResponse>(
      "/api/v1/product-categories",
      {
        method: "POST",
        body: payload,
      }
    );
  },

  /**
   * تحديث تصنيف.
   */
  async update(
    id: number,
    payload: CategoryPayload
  ): Promise<CategoryResponse> {
    return apiRequest<CategoryResponse>(
      `/api/v1/product-categories/${id}`,
      {
        method: "PUT",
        body: payload,
      }
    );
  },

  /**
   * حذف تصنيف.
   */
  async delete(
    id: number
  ): Promise<DeleteCategoryResponse> {
    return apiRequest<DeleteCategoryResponse>(
      `/api/v1/product-categories/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
