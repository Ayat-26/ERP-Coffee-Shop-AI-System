
"use client";

import { useCallback, useEffect, useState } from "react";

import { productsService } from "@/services/products.service";
import { productVariantsService } from "@/services/product-variants.service";
import { branchService } from "@/services/branch.service";
import { warehouseService } from "@/services/warehouse.service";

import type { Product } from "@/types/product";
import type { ProductVariant } from "@/types/product-variant";
import type { Branch } from "@/types/branch";
import type { Warehouse } from "@/types/warehouse";

export function useProductionFormData() {
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const [loading, setLoading] = useState(true);
  const [variantsLoading, setVariantsLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [warehousesLoading, setWarehousesLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [variantsError, setVariantsError] = useState<string | null>(null);
  const [branchesError, setBranchesError] = useState<string | null>(null);
  const [warehousesError, setWarehousesError] = useState<string | null>(null);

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
   * تحميل الفروع التي يملك المستخدم صلاحية تنفيذ العمليات فيها.
   */
  const fetchBranches = useCallback(async () => {
    try {
      setBranchesLoading(true);
      setBranchesError(null);

      const response =
        await branchService.getAvailableForTransactions();

      setBranches(response.data.items ?? []);
    } catch (err: unknown) {
      console.error("Error loading production branches:", err);

      setBranchesError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الفروع."
      );

      setBranches([]);
    } finally {
      setBranchesLoading(false);
    }
  }, []);

  /**
   * تحميل المستودعات النشطة التابعة للفرع المحدد.
   */
  const fetchWarehouses = useCallback(async (branchId: number) => {
    try {
      setWarehousesLoading(true);
      setWarehousesError(null);
      setWarehouses([]);

      const response = await warehouseService.getAll(branchId);

      setWarehouses(response.data.items ?? []);
    } catch (err: unknown) {
      console.error("Error loading production warehouses:", err);

      setWarehousesError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل المستودعات."
      );

      setWarehouses([]);
    } finally {
      setWarehousesLoading(false);
    }
  }, []);

  /**
   * مسح المتغيرات عند تغيير المنتج أو إلغاء اختياره.
   */
  const clearVariants = useCallback(() => {
    setVariants([]);
    setVariantsError(null);
    setVariantsLoading(false);
  }, []);

  /**
   * مسح المستودعات عند تغيير الفرع أو إلغاء اختياره.
   */
  const clearWarehouses = useCallback(() => {
    setWarehouses([]);
    setWarehousesError(null);
    setWarehousesLoading(false);
  }, []);

  useEffect(() => {
    void fetchProducts();
    void fetchBranches();
  }, [fetchProducts, fetchBranches]);

  return {
    products,
    variants,
    branches,
    warehouses,

    loading,
    variantsLoading,
    branchesLoading,
    warehousesLoading,

    error,
    variantsError,
    branchesError,
    warehousesError,

    fetchProducts,
    fetchVariants,
    fetchBranches,
    fetchWarehouses,

    clearVariants,
    clearWarehouses,
  };
}
