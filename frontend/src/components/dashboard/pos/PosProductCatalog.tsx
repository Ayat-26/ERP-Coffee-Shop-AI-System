
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { posService } from "@/services/pos.service";

import type {
  PosCategory,
  PosProduct,
  PosVariant,
} from "@/types/pos";

import SearchInput from "@/components/dashboard/shared/SearchInput";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import PosProductCard from "@/components/dashboard/pos/PosProductCard";
import PosCategoryFilter from "@/components/dashboard/pos/PosCategoryFilter";

interface PosProductCatalogProps {
  branchId: number;
  onAddItem: (product: PosProduct, variant: PosVariant) => void;
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);

export default function PosProductCatalog({
  branchId,
  onAddItem,
}: PosProductCatalogProps) {
  const [products, setProducts] = useState<PosProduct[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    if (!branchId) {
      setProducts([]);
      setLoading(false);
      setError("تعذر تحديد الفرع المرتبط بجلسة نقطة البيع.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await posService.getProducts(
        branchId,
        search.trim() || undefined,
        selectedCategoryId ?? undefined,
        currentPage
      );

      const paginator = response.data.products;

      setProducts(paginator.data ?? []);
      setCurrentPage(paginator.current_page ?? 1);
      setLastPage(paginator.last_page ?? 1);
    } catch (err) {
      setProducts([]);
      setError(
        err instanceof Error ? err.message : "تعذر تحميل المنتجات."
      );
    } finally {
      setLoading(false);
    }
  }, [branchId, search, selectedCategoryId, currentPage]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadProducts();
    }, search.trim() ? 300 : 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadProducts, search]);

  const categories = useMemo<PosCategory[]>(() => {
    const uniqueCategories = new Map<number, PosCategory>();

    products.forEach((product) => {
      if (product.category_id && product.category) {
        uniqueCategories.set(product.category_id, {
          category_id: product.category.category_id,
          category_name: product.category.category_name,
        });
      }
    });

    return Array.from(uniqueCategories.values());
  }, [products]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > lastPage || page === currentPage) return;
    setCurrentPage(page);
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCategoryId(null);
    setCurrentPage(1);
  };

  return (
    <section className="min-w-0 space-y-3 sm:space-y-4">
      {/* البحث والتصنيفات */}
      <div className="min-w-0 rounded-xl border border-border bg-surface p-3 sm:p-4">
        <SearchInput
          value={search}
          onChange={handleSearchChange}
          placeholder="ابحث باسم المنتج أو الرمز..."
          label="البحث عن منتج"
        />

        <div className="mt-3 sm:mt-4">
          <PosCategoryFilter
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onChange={handleCategoryChange}
          />
        </div>
      </div>

      {/* رسالة الخطأ */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/20 bg-surface p-4 text-sm text-danger"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => void loadProducts()}
            className="mt-2 font-semibold underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* التحميل */}
      {loading ? (
        <div className="rounded-xl border border-border bg-surface py-10">
          <LoadingState />
        </div>
      ) : products.length === 0 ? (
        /* لا توجد منتجات */
        <div className="rounded-xl border border-dashed border-border bg-surface px-4 py-10 text-center sm:py-12">
          <p className="font-semibold text-foreground">
            لا توجد منتجات
          </p>

          <p className="mt-2 text-sm text-text-secondary">
            لم نعثر على منتجات مطابقة لبحثك أو للتصنيف المحدد.
          </p>

          {(search || selectedCategoryId !== null) && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 text-sm font-semibold text-accent transition hover:opacity-75"
            >
              مسح عوامل التصفية
            </button>
          )}
        </div>
      ) : (
        <>
          {/* شبكة المنتجات */}
          <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 2xl:grid-cols-4">
            {products.map((product) => (
              <PosProductCard
                key={product.product_id}
                product={product}
                onAddItem={onAddItem}
              />
            ))}
          </div>

          {/* ترقيم الصفحات */}
          {lastPage > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-3 sm:px-4">
              <p className="text-xs text-text-secondary sm:text-sm">
                الصفحة{" "}
                <span dir="ltr" className="font-semibold tabular-nums">
                  {formatNumber(currentPage)}
                </span>
                {" "}من{" "}
                <span dir="ltr" className="font-semibold tabular-nums">
                  {formatNumber(lastPage)}
                </span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground transition hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                >
                  السابقة
                </button>

                <button
                  type="button"
                  disabled={currentPage >= lastPage}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground transition hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                >
                  التالية
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
