
import { apiRequest } from "@/lib/api";

import type {
  DeleteProductResponse,
  ProductCategoriesResponse,
  ProductFilters,
  ProductPayload,
  ProductResponse,
  ProductsResponse,
} from "@/types/product";

function toFormData(payload: ProductPayload): FormData {
  const formData = new FormData();

  formData.append("category_id", String(payload.category_id));
  formData.append("product_code", payload.product_code);
  formData.append("product_name", payload.product_name);
  formData.append("description", payload.description ?? "");
  formData.append("product_kind", payload.product_kind);
  formData.append("is_active", payload.is_active ? "1" : "0");

  if (payload.image) {
    formData.append("image", payload.image);
  }

  return formData;
}

export const productsService = {
  async getAll(filters: ProductFilters = {}): Promise<ProductsResponse> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    if (filters.product_kind && filters.product_kind !== "all") {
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

  async getCategories(): Promise<ProductCategoriesResponse> {
    return apiRequest<ProductCategoriesResponse>(
      "/api/v1/products/categories"
    );
  },

  async getById(id: number): Promise<ProductResponse> {
    return apiRequest<ProductResponse>(`/api/v1/products/${id}`);
  },

  async create(payload: ProductPayload): Promise<ProductResponse> {
    return apiRequest<ProductResponse>("/api/v1/products", {
      method: "POST",
      body: toFormData(payload),
    });
  },

  async update(
    id: number,
    payload: ProductPayload
  ): Promise<ProductResponse> {
    const formData = toFormData(payload);

    // Laravel يستقبل الملفات مع POST ويدعم محاكاة PUT.
    formData.append("_method", "PUT");

    return apiRequest<ProductResponse>(`/api/v1/products/${id}`, {
      method: "POST",
      body: formData,
    });
  },

  async delete(id: number): Promise<DeleteProductResponse> {
    return apiRequest<DeleteProductResponse>(
      `/api/v1/products/${id}`,
      {
        method: "DELETE",
      }
    );
  },
};
