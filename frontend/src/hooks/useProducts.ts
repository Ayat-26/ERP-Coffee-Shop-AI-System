
"use client";

import { useCallback, useEffect, useState } from "react";

import { productsService } from "@/services/products.service";

import type {
  ProductFilters,
  ProductPayload,
  ProductsData,
} from "@/types/product";

const initialData: ProductsData = {
  items: [],
  pagination: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  },
  stats: {
    total: 0,
    active: 0,
    inactive: 0,
    sellable: 0,
    semi_finished: 0,
    raw_material: 0,
    service: 0,
  },
};

export function useProducts() {
  const [data, setData] = useState<ProductsData>(initialData);

  const [filters, setFilters] = useState<ProductFilters>({
    search: "",
    status: "all",
    product_kind: "all",
    category_id: "all",
    page: 1,
    per_page: 10,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await productsService.getAll(filters);

      setData(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل المنتجات."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const updateFilters = (values: Partial<ProductFilters>) => {
    setFilters((current) => ({
      ...current,
      ...values,
    }));
  };

  const createProduct = async (payload: ProductPayload) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await productsService.create(payload);

      await fetchProducts();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر إنشاء المنتج.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const updateProduct = async (
    id: number,
    payload: ProductPayload
  ) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await productsService.update(id, payload);

      await fetchProducts();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر تحديث المنتج.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteProduct = async (id: number) => {
    try {
      setSubmitting(true);
      setError(null);

      const response = await productsService.delete(id);

      await fetchProducts();

      return response;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "تعذر حذف المنتج.";

      setError(message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  return {
    products: data.items,
    pagination: data.pagination,
    stats: data.stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh: fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  };
}
