
"use client";

import { useCallback, useEffect, useState } from "react";

import { productsService } from "@/services/products.service";
import { productVariantsService } from "@/services/product-variants.service";
import { ingredientsService } from "@/services/ingredients.service";
import { unitsOfMeasureService } from "@/services/units-of-measure.service";

import type { Product } from "@/types/product";
import type { ProductVariant } from "@/types/product-variant";
import type { Ingredient, IngredientUnit } from "@/types/ingredient";

export function useRecipeFormData() {
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [units, setUnits] = useState<IngredientUnit[]>([]);

  const [loading, setLoading] = useState(true);
  const [variantsLoading, setVariantsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variantsError, setVariantsError] = useState<string | null>(null);

  /**
   * تحميل المنتجات والمكونات ووحدات القياس.
   */
  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [productsResponse, ingredientsResponse, unitsResponse] =
        await Promise.all([
          productsService.getAll({
            status: "active",
            page: 1,
            per_page: 100,
          }),
          ingredientsService.getAll({
            status: "active",
            page: 1,
            per_page: 100,
          }),
          unitsOfMeasureService.getAll(),
        ]);

     setProducts(
  (productsResponse.data.items ?? []).filter(
    (product) =>
      product.product_kind === "SELLABLE" ||
      product.product_kind === "SEMI_FINISHED"
  )
);
      setIngredients(ingredientsResponse.data.items ?? []);
      setUnits(unitsResponse.data ?? []);
    } catch (err) {
      console.error("Error loading recipe form data:", err);

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل بيانات نموذج الوصفة."
      );

      setProducts([]);
      setIngredients([]);
      setUnits([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * تحميل متغيرات المنتج المحدد.
   */
  const fetchVariants = useCallback(async (productId: number) => {
    try {
      setVariantsLoading(true);
      setVariantsError(null);
      setVariants([]);

      const response = await productVariantsService.getAll(productId, {
        status: "active",
        page: 1,
        per_page: 100,
      });

      setVariants(response.data.items ?? []);
    } catch (err) {
      console.error("Error loading product variants:", err);

      setVariantsError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل متغيرات المنتج."
      );

      setVariants([]);
    } finally {
      setVariantsLoading(false);
    }
  }, []);

  /**
   * مسح المتغيرات عند إلغاء اختيار المنتج.
   */
  const clearVariants = useCallback(() => {
    setVariants([]);
    setVariantsError(null);
    setVariantsLoading(false);
  }, []);

  useEffect(() => {
    void fetchInitialData();
  }, [fetchInitialData]);

  return {
    products,
    variants,
    ingredients,
    units,

    loading,
    variantsLoading,

    error,
    variantsError,

    fetchInitialData,
    fetchVariants,
    clearVariants,
  };
}
