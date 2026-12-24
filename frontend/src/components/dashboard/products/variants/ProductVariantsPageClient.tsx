
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Plus,
  RotateCcw,
} from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import ProductVariantsTable from "./ProductVariantsTable";
import ProductVariantDialog from "./ProductVariantDialog";
import ProductVariantPricesDialog from "./ProductVariantPricesDialog";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import useProductVariants from "@/hooks/useProductVariants";
import { productsService } from "@/services/products.service";

import type { Product } from "@/types/product";
import type {
  ProductVariant,
  ProductVariantPayload,
} from "@/types/product-variant";

interface ProductVariantsPageClientProps {
  productId: number;
}

export default function ProductVariantsPageClient({
  productId,
}: ProductVariantsPageClientProps) {
  const router = useRouter();

  const {
    variants,
    pagination,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh,
    createVariant,
    updateVariant,
    deleteVariant,
  } = useProductVariants(productId);

  // بيانات المنتج
  const [product, setProduct] = useState<Product | null>(null);
  const [productLoading, setProductLoading] = useState(true);
  const [productError, setProductError] = useState("");

  // نافذة المتغير
  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariant | null>(null);

  // نافذة أسعار المتغير
  const [pricesDialogOpen, setPricesDialogOpen] = useState(false);

  const [selectedPriceVariant, setSelectedPriceVariant] =
    useState<ProductVariant | null>(null);

  // الحذف والأخطاء
  const [variantToDelete, setVariantToDelete] =
    useState<ProductVariant | null>(null);

  const [actionError, setActionError] = useState("");

  // تحميل بيانات المنتج
  useEffect(() => {
    let mounted = true;

    async function loadProduct() {
      try {
        setProductLoading(true);
        setProductError("");

        const response = await productsService.getById(productId);

        if (mounted) {
          setProduct(response.data);
        }
      } catch (err) {
        if (mounted) {
          setProductError(
            err instanceof Error
              ? err.message
              : "تعذر تحميل بيانات المنتج."
          );
        }
      } finally {
        if (mounted) {
          setProductLoading(false);
        }
      }
    }

    void loadProduct();

    return () => {
      mounted = false;
    };
  }, [productId]);

  // إنشاء متغير
  function handleCreate() {
    setActionError("");
    setSelectedVariant(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // عرض متغير
  function handleView(variant: ProductVariant) {
    setActionError("");
    setSelectedVariant(variant);
    setDialogMode("view");
    setDialogOpen(true);
  }

  // تعديل متغير
  function handleEdit(variant: ProductVariant) {
    setActionError("");
    setSelectedVariant(variant);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  // فتح إدارة أسعار المتغير
  function handleManagePrices(variant: ProductVariant) {
    setSelectedPriceVariant(variant);
    setPricesDialogOpen(true);
  }

  // إغلاق نافذة الأسعار
  function handleClosePricesDialog() {
    setPricesDialogOpen(false);
    setSelectedPriceVariant(null);
  }

  // حفظ المتغير
  async function handleSubmit(payload: ProductVariantPayload) {
    setActionError("");

    try {
      if (selectedVariant) {
        await updateVariant(selectedVariant.variant_id, payload);
      } else {
        await createVariant(payload);
      }

      setDialogOpen(false);
      setSelectedVariant(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات المتغير."
      );

      throw err;
    }
  }

  // حذف المتغير
  async function handleDelete() {
    if (!variantToDelete) return;

    setActionError("");

    try {
      await deleteVariant(variantToDelete.variant_id);
      setVariantToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف المتغير."
      );
    }
  }

  // تغيير حالة المتغير
  async function handleToggleStatus(variant: ProductVariant) {
    setActionError("");

    try {
      await updateVariant(variant.variant_id, {
        variant_name: variant.variant_name,
        sku: variant.sku ?? null,
        barcode: variant.barcode ?? null,
        is_active: !variant.is_active,
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة المتغير."
      );
    }
  }

  // إغلاق نافذة المتغير
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedVariant(null);
    setDialogMode("create");
    setActionError("");
  }

  // إعادة تعيين الفلاتر
  function handleResetFilters() {
    updateFilters({
      search: "",
      status: "all",
      page: 1,
    });
  }

  // حالة تحميل المنتج
  if (productLoading) {
    return (
      <LoadingState
        message="جارٍ تحميل بيانات المنتج..."
        fullPage
      />
    );
  }

  // تعذر تحميل المنتج
  if (productError || !product) {
    return (
      <div className="space-y-4">
        <Button
          type="button"
          variant="filter"
          onClick={() => router.push("/products")}
        >
          <ArrowRight size={17} />
          العودة إلى المنتجات
        </Button>

        <div
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          {productError || "لم يتم العثور على المنتج."}
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="متغيرات المنتج"
        description={`إدارة المتغيرات الخاصة بالمنتج: ${product.product_name}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="filter"
              onClick={() => router.push("/products")}
              className="h-10 px-3"
            >
              <ArrowRight size={17} />
              المنتجات
            </Button>

            <Button
              type="button"
              variant="primary"
              onClick={handleCreate}
              className="h-10 px-4"
            >
              <Plus size={18} />
              إضافة متغير
            </Button>
          </div>
        }
      />

      {/* Product Information */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div>
            <p className="mb-1 text-xs text-text-muted">
              اسم المنتج
            </p>
            <p className="font-semibold text-foreground">
              {product.product_name}
            </p>
          </div>

          <div>
            <p className="mb-1 text-xs text-text-muted">
              رمز المنتج
            </p>
            <p className="text-sm font-medium text-text-secondary">
              {product.product_code}
            </p>
          </div>

          <div>
            <p className="mb-1 text-xs text-text-muted">
              عدد المتغيرات
            </p>
            <p className="text-sm font-semibold text-foreground">
              {pagination.total}
            </p>
          </div>
        </div>
      </div>

      {/* Action Error */}
      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          <p>{actionError}</p>

          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="إغلاق رسالة الخطأ"
            className="text-lg leading-none"
          >
            ×
          </button>
        </div>
      )}

      {/* API Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => void refresh()}
            className="font-semibold underline underline-offset-4"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Filters */}
      <TableFilters title="قائمة المتغيرات">
        <div className="w-full lg:max-w-sm">
          <Input
            id="variant-search"
            name="search"
            type="search"
            label="البحث عن متغير"
            hideLabel
            value={filters.search ?? ""}
            onChange={(event) =>
              updateFilters({
                search: event.target.value,
                page: 1,
              })
            }
            placeholder="ابحث بالاسم أو SKU أو الباركود..."
          />
        </div>

        <div className="w-full sm:w-40">
          <Select
            selectSize="md"
            value={filters.status ?? "all"}
            onChange={(event) =>
              updateFilters({
                status: event.target.value as
                  | "all"
                  | "active"
                  | "inactive",
                page: 1,
              })
            }
            placeholder=""
            options={[
              { label: "جميع الحالات", value: "all" },
              { label: "نشط", value: "active" },
              { label: "غير نشط", value: "inactive" },
            ]}
          />
        </div>

        <Button
          type="button"
          variant="filter"
          onClick={handleResetFilters}
          className="h-10 px-4"
        >
          <RotateCcw size={16} />
          إعادة تعيين الفلاتر
        </Button>
      </TableFilters>

      {/* Variants Table */}
      <ProductVariantsTable
        variants={variants}
        pagination={pagination}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={setVariantToDelete}
        onToggleStatus={handleToggleStatus}
        onPrices={handleManagePrices}
        onPageChange={(page) => updateFilters({ page })}
        submitting={submitting}
        loading={loading}
      />

      {/* Create / Edit / View Variant Dialog */}
      <ProductVariantDialog
        open={dialogOpen}
        variant={selectedVariant}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Product Variant Prices Dialog */}
      <ProductVariantPricesDialog
        open={pricesDialogOpen}
        variant={selectedPriceVariant}
        onClose={handleClosePricesDialog}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(variantToDelete)}
        onClose={() => setVariantToDelete(null)}
        onConfirm={handleDelete}
        title="حذف المتغير"
        message={
          variantToDelete
            ? `هل أنت متأكد من حذف المتغير "${variantToDelete.variant_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف المتغير"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
