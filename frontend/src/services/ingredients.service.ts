
import { apiRequest } from "@/lib/api";

import type {
  IngredientFilters,
  IngredientPayload,
  IngredientResponse,
  IngredientsResponse,
  DeleteIngredientResponse,
} from "@/types/ingredient";

export const ingredientsService = {
  /**
   * جلب المكونات مع البحث والتصفية والترقيم والإحصائيات.
   */
  async getAll(
    filters: IngredientFilters = {}
  ): Promise<IngredientsResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.append("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.append("status", filters.status);
    }

    if (filters.page) {
      params.append("page", String(filters.page));
    }

    if (filters.per_page) {
      params.append("per_page", String(filters.per_page));
    }

    const query = params.toString();

    return apiRequest<IngredientsResponse>(
      `/api/v1/ingredients${query ? `?${query}` : ""}`,
      {
        method: "GET",
      }
    );
  },

  /**
   * إضافة مكون جديد.
   */
  async create(
    payload: IngredientPayload
  ): Promise<IngredientResponse> {
    return apiRequest<IngredientResponse>(
      "/api/v1/ingredients",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * عرض تفاصيل مكون.
   */
  async getById(id: number): Promise<IngredientResponse> {
    return apiRequest<IngredientResponse>(
      `/api/v1/ingredients/${id}`,
      {
        method: "GET",
      }
    );
  },

  /**
   * تعديل مكون.
   */
  async update(
    id: number,
    payload: Partial<IngredientPayload>
  ): Promise<IngredientResponse> {
    return apiRequest<IngredientResponse>(
      `/api/v1/ingredients/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  },

  /**
   * حذف مكون.
   */
  async delete(
    id: number
  ): Promise<DeleteIngredientResponse> {
    return apiRequest<DeleteIngredientResponse>(
      `/api/v1/ingredients/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
