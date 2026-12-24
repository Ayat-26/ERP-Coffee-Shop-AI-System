
import { apiRequest } from "@/lib/api";

import type {
  RecipeFilters,
  RecipePayload,
  RecipeResponse,
  RecipesResponse,
  DeleteRecipeResponse,
} from "@/types/recipe";

export const recipesService = {
  /**
   * جلب الوصفات مع البحث والتصفية والترقيم.
   */
  async getAll(filters: RecipeFilters = {}): Promise<RecipesResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.append("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.append("status", filters.status);
    }

    if (filters.variant_id) {
      params.append("variant_id", String(filters.variant_id));
    }

    if (filters.page) {
      params.append("page", String(filters.page));
    }

    if (filters.per_page) {
      params.append("per_page", String(filters.per_page));
    }

    const query = params.toString();

    return apiRequest<RecipesResponse>(
      `/api/v1/recipes${query ? `?${query}` : ""}`,
      { method: "GET" }
    );
  },

  /**
   * جلب وصفة واحدة مع مكوناتها.
   */
  async getById(id: number): Promise<RecipeResponse> {
    return apiRequest<RecipeResponse>(
      `/api/v1/recipes/${id}`,
      { method: "GET" }
    );
  },

  /**
   * إنشاء وصفة جديدة مع مكوناتها.
   */
  async create(payload: RecipePayload): Promise<RecipeResponse> {
    return apiRequest<RecipeResponse>(
      "/api/v1/recipes",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * تحديث بيانات الوصفة ومكوناتها.
   */
  async update(
    id: number,
    payload: Partial<RecipePayload>
  ): Promise<RecipeResponse> {
    return apiRequest<RecipeResponse>(
      `/api/v1/recipes/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * حذف وصفة.
   */
  async delete(id: number): Promise<DeleteRecipeResponse> {
    return apiRequest<DeleteRecipeResponse>(
      `/api/v1/recipes/${id}`,
      { method: "DELETE" }
    );
  },

  /**
   * تفعيل وصفة.
   */
  async activate(id: number): Promise<RecipeResponse> {
    return apiRequest<RecipeResponse>(
      `/api/v1/recipes/${id}/activate`,
      { method: "PATCH" }
    );
  },

  /**
   * إيقاف وصفة.
   */
  async deactivate(id: number): Promise<RecipeResponse> {
    return apiRequest<RecipeResponse>(
      `/api/v1/recipes/${id}/deactivate`,
      { method: "PATCH" }
    );
  },
};
