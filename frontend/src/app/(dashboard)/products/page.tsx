
"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import ProductsStats from "@/components/dashboard/products/ProductsStats";
import ProductsTable from "@/components/dashboard/products/ProductsTable";
import ProductDialog from "@/components/dashboard/products/ProductDialog";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { useProducts } from "@/hooks/useProducts";

import type {
  Product,
  ProductPayload,
  ProductKind,
} from "@/types/product";

export default function ProductsPage() {
  const {
    products,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useProducts();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [productToDelete, setProductToDelete] =
    useState<Product | null>(null);

  const [actionError, setActionError] = useState("");

  // Open create dialog
  function handleCreate() {
    setActionError("");
    setSelectedProduct(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // Open edit dialog
  function handleEdit(product: Product) {
    setActionError("");
    setSelectedProduct(product);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  // Open view dialog
  function handleView(product: Product) {
    setActionError("");
    setSelectedProduct(product);
    setDialogMode("view");
    setDialogOpen(true);
  }

  // Create / Update product
  async function handleSubmit(payload: ProductPayload) {
    setActionError("");

    try {
      if (selectedProduct) {
        await updateProduct(
          selectedProduct.product_id,
          payload
        );
      } else {
        await createProduct(payload);
      }

      setDialogOpen(false);
      setSelectedProduct(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات المنتج."
      );

      throw err;
    }
  }

  // Delete product
  async function handleDelete() {
    if (!productToDelete) return;

    setActionError("");

    try {
      await deleteProduct(productToDelete.product_id);
      setProductToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف المنتج."
      );
    }
  }

  // Toggle product status
  async function handleToggleStatus(product: Product) {
    setActionError("");

    try {
      await updateProduct(product.product_id, {
        category_id: product.category_id ?? null,
        product_code: product.product_code,
        product_name: product.product_name,
        description: product.description ?? null,
        product_kind: product.product_kind,
        is_active: !product.is_active,
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة المنتج."
      );
    }
  }

  // Close dialog
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedProduct(null);
    setDialogMode("create");
    setActionError("");
  }

  // Reset filters
  function handleResetFilters() {
    updateFilters({
      search: "",
      status: "all",
      product_kind: "all",
      category_id: "all",
      page: 1,
    });
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="المنتجات"
        description="إدارة منتجات المنشأة ومتابعة بياناتها."
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة منتج
          </Button>
        }
      />

      {/* Action Error */}
      {actionError && (
        <div
          role="alert"
          className="
            flex items-start justify-between gap-3
            rounded-lg border border-danger/20
            bg-danger-light px-4 py-3
            text-sm text-danger
          "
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
          className="
            flex flex-wrap items-center justify-between gap-3
            rounded-lg border border-danger/20
            bg-danger-light px-4 py-3
            text-sm text-danger
          "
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

      {/* Loading */}
      {loading && products.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل المنتجات..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <ProductsStats stats={stats} />

          {/* Filters */}
          <TableFilters title="قائمة المنتجات">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <Input
                id="product-search"
                name="search"
                type="search"
                label="البحث عن منتج"
                hideLabel
                value={filters.search ?? ""}
                onChange={(event) =>
                  updateFilters({
                    search: event.target.value,
                    page: 1,
                  })
                }
                placeholder="ابحث باسم المنتج أو رمزه..."
              />
            </div>

            {/* Status Filter */}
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

            {/* Product Kind Filter */}
            <div className="w-full sm:w-48">
              <Select
                value={filters.product_kind ?? "all"}
                onChange={(event) =>
                  updateFilters({
                    product_kind: event.target.value as
                      | "all"
                      | ProductKind,
                    page: 1,
                  })
                }
                placeholder=""
                options={[
                  { label: "جميع الأنواع", value: "all" },
                  { label: "قابل للبيع", value: "SELLABLE" },
                  {
                    label: "نصف مصنع",
                    value: "SEMI_FINISHED",
                  },
                  {
                    label: "مادة خام",
                    value: "RAW_MATERIAL",
                  },
                  { label: "خدمة", value: "SERVICE" },
                ]}
              />
            </div>

            {/* Reset Filters */}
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

          {/* Products Table */}
          <ProductsTable
            products={products}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setProductToDelete}
            onToggleStatus={handleToggleStatus}
            onPageChange={(page) =>
              updateFilters({ page })
            }
            submitting={submitting}
            loading={loading}
          />
        </>
      )}

      {/* Create / Edit / View Dialog */}
      <ProductDialog
        open={dialogOpen}
        product={selectedProduct}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleDelete}
        title="حذف المنتج"
        message={
          productToDelete
            ? `هل أنت متأكد من حذف المنتج "${productToDelete.product_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف المنتج"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
