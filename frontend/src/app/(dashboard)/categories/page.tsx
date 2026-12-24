
"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import CategoriesStats from "@/components/dashboard/categories/CategoriesStats";
import CategoriesTable from "@/components/dashboard/categories/CategoriesTable";
import CategoryDialog from "@/components/dashboard/categories/CategoryDialog";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { useCategories } from "@/hooks/useCategories";

import type {
  ProductCategory,
  CategoryPayload,
} from "@/types/category";

export default function CategoriesPage() {
  const {
    categories,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedCategory, setSelectedCategory] =
    useState<ProductCategory | null>(null);

  const [categoryToDelete, setCategoryToDelete] =
    useState<ProductCategory | null>(null);

  const [actionError, setActionError] = useState("");

  // Open create dialog
  function handleCreate() {
    setActionError("");
    setSelectedCategory(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // Open edit dialog
  function handleEdit(category: ProductCategory) {
    setActionError("");
    setSelectedCategory(category);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  // Open view dialog
  function handleView(category: ProductCategory) {
    setActionError("");
    setSelectedCategory(category);
    setDialogMode("view");
    setDialogOpen(true);
  }

  // Create / Update category
  async function handleSubmit(payload: CategoryPayload) {
    setActionError("");

    try {
      if (selectedCategory) {
        await updateCategory(
          selectedCategory.category_id,
          payload
        );
      } else {
        await createCategory(payload);
      }

      setDialogOpen(false);
      setSelectedCategory(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات التصنيف."
      );

      throw err;
    }
  }

  // Delete category
  async function handleDelete() {
    if (!categoryToDelete) return;

    setActionError("");

    try {
      await deleteCategory(categoryToDelete.category_id);
      setCategoryToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف التصنيف."
      );
    }
  }

  // Toggle category status
  async function handleToggleStatus(category: ProductCategory) {
    setActionError("");

    try {
      await updateCategory(category.category_id, {
        category_name: category.category_name,
        parent_category_id: category.parent_category_id ?? null,
        is_active: !category.is_active,
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة التصنيف."
      );
    }
  }

  // Close dialog
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedCategory(null);
    setDialogMode("create");
    setActionError("");
  }

  // Reset filters
  function handleResetFilters() {
    updateFilters({
      search: "",
      status: "all",
      parent: "all",
      page: 1,
    });
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="تصنيفات المنتجات"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة تصنيف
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
      {loading && categories.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل تصنيفات المنتجات..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <CategoriesStats stats={stats} />

          {/* Filters */}
          <TableFilters
            title="قائمة التصنيفات"
           
          >
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <Input
                id="category-search"
                name="search"
                type="search"
                label="البحث عن تصنيف"
                hideLabel
                value={filters.search ?? ""}
                onChange={(event) =>
                  updateFilters({
                    search: event.target.value,
                    page: 1,
                  })
                }
                placeholder="ابحث باسم التصنيف..."
              />
            </div>

            {/* Status Filter */}
            <div className="w-full sm:w-44">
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

            {/* Category Type Filter */}
            <div className="w-full sm:w-44">
              <Select
                value={filters.parent ?? "all"}
                onChange={(event) =>
                  updateFilters({
                    parent: event.target.value as
                      | "all"
                      | "main"
                      | "sub",
                    page: 1,
                  })
                }
                placeholder=""
                options={[
                  { label: "جميع التصنيفات", value: "all" },
                  { label: "رئيسية فقط", value: "main" },
                  { label: "فرعية فقط", value: "sub" },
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

          {/* Categories Table */}
          <CategoriesTable
            categories={categories}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setCategoryToDelete}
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
      <CategoryDialog
        open={dialogOpen}
        category={selectedCategory}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleDelete}
        title="حذف التصنيف"
        message={
          categoryToDelete
            ? `هل أنت متأكد من حذف التصنيف "${categoryToDelete.category_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف التصنيف"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
