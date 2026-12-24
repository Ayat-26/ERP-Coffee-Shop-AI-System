
"use client";

import { useCallback, useEffect, useState } from "react";

import { productsService } from "@/services/products.service";
import { productVariantsService } from "@/services/product-variants.service";

import type { Product } from "@/types/product";
import type { ProductVariant } from "@/types/product-variant";

export function useProductionFormData() {
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  const [loading, setLoading] = useState(true);
  const [variantsLoading, setVariantsLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [variantsError, setVariantsError] = useState<string | null>(null);

  /**
   * تحميل المنتجات النشطة القابلة للبيع
   * والمنتجات نصف المصنعة.
   */
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await productsService.getAll({
        status: "active",
        page: 1,
        per_page: 100,
      });

      const availableProducts = (
        response.data.items ?? []
      ).filter(
        (product) =>
          product.product_kind === "SELLABLE" ||
          product.product_kind === "SEMI_FINISHED"
      );

      setProducts(availableProducts);
    } catch (err: unknown) {
      console.error("Error loading production products:", err);

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل المنتجات."
      );

      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * تحميل المتغيرات النشطة للمنتج المحدد.
   */
  const fetchVariants = useCallback(
    async (productId: number) => {
      try {
        setVariantsLoading(true);
        setVariantsError(null);
        setVariants([]);

        const response = await productVariantsService.getAll(
          productId,
          {
            status: "active",
            page: 1,
            per_page: 100,
          }
        );

        setVariants(response.data.items ?? []);
      } catch (err: unknown) {
        console.error("Error loading production variants:", err);

        setVariantsError(
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء تحميل متغيرات المنتج."
        );

        setVariants([]);
      } finally {
        setVariantsLoading(false);
      }
    },
    []
  );

  /**
   * مسح المتغيرات عند تغيير المنتج أو إلغاء اختياره.
   */
  const clearVariants = useCallback(() => {
    setVariants([]);
    setVariantsError(null);
    setVariantsLoading(false);
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    variants,

    loading,
    variantsLoading,

    error,
    variantsError,

    fetchProducts,
    fetchVariants,
    clearVariants,
  };
}
