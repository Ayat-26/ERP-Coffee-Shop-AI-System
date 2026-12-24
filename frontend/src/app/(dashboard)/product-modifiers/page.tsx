
"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import ProductModifiersStats from "@/components/dashboard/product-modifiers/ProductModifiersStats";
import ProductModifiersTable from "@/components/dashboard/product-modifiers/ProductModifiersTable";
import ProductModifierDialog from "@/components/dashboard/product-modifiers/ProductModifierDialog";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { useProductModifiers } from "@/hooks/useProductModifiers";
import { productModifiersService } from "@/services/product-modifiers.service";

import type {
  ProductModifier,
  ProductModifierPayload,
  ProductModifierUpdatePayload,
} from "@/types/product-modifier";

export default function ProductModifiersPage() {
  const {
    modifiers,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh,
    createModifier,
    updateModifier,
    deleteModifier,
    createOption,
    updateOption,
    deleteOption,
  } = useProductModifiers();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedModifier, setSelectedModifier] =
    useState<ProductModifier | null>(null);

  const [modifierToDelete, setModifierToDelete] =
    useState<ProductModifier | null>(null);

  const [actionError, setActionError] = useState("");

  // Open create dialog
  function handleCreate() {
    setActionError("");
    setSelectedModifier(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // Open edit dialog
  async function handleEdit(modifier: ProductModifier) {
    setActionError("");

    try {
      const response = await productModifiersService.getById(
        modifier.modifier_id
      );

      setSelectedModifier(response.data);
      setDialogMode("edit");
      setDialogOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل بيانات المعدّل."
      );
    }
  }

  // Open view dialog
  async function handleView(modifier: ProductModifier) {
    setActionError("");

    try {
      const response = await productModifiersService.getById(
        modifier.modifier_id
      );

      setSelectedModifier(response.data);
      setDialogMode("view");
      setDialogOpen(true);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل بيانات المعدّل."
      );
    }
  }

  // Create / Update modifier
  async function handleSubmit(
    payload: ProductModifierPayload | ProductModifierUpdatePayload
  ) {
    setActionError("");

    try {
      if (selectedModifier) {
        await updateModifier(
          selectedModifier.modifier_id,
          payload as ProductModifierUpdatePayload
        );
      } else {
        await createModifier(
          payload as ProductModifierPayload
        );
      }

      setDialogOpen(false);
      setSelectedModifier(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات معدّل المنتج."
      );

      throw err;
    }
  }

  // Delete modifier
  async function handleDelete() {
    if (!modifierToDelete) return;

    setActionError("");

    try {
      await deleteModifier(modifierToDelete.modifier_id);
      setModifierToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف معدّل المنتج."
      );
    }
  }

  // Toggle modifier status
  async function handleToggleStatus(modifier: ProductModifier) {
    setActionError("");

    try {
      await updateModifier(modifier.modifier_id, {
        modifier_name: modifier.modifier_name,
        modifier_type: modifier.modifier_type,
        is_required: modifier.is_required,
        is_active: !modifier.is_active,
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة المعدّل."
      );
    }
  }

  // Close dialog
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedModifier(null);
    setDialogMode("create");
    setActionError("");
  }

  // Reset filters
  function handleResetFilters() {
    updateFilters({
      search: "",
      status: "all",
      page: 1,
      per_page: 10,
    });
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="معدّلات المنتجات"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة معدّل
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
      {loading && modifiers.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل معدّلات المنتجات..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <ProductModifiersStats stats={stats} />

          {/* Filters */}
          <TableFilters title="قائمة معدّلات المنتجات">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <Input
                id="modifier-search"
                name="search"
                type="search"
                label="البحث عن معدّل"
                hideLabel
                value={filters.search ?? ""}
                onChange={(event) =>
                  updateFilters({
                    search: event.target.value,
                    page: 1,
                  })
                }
                placeholder="ابحث باسم المعدّل..."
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

          {/* Product Modifiers Table */}
          <ProductModifiersTable
            modifiers={modifiers}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setModifierToDelete}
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
      <ProductModifierDialog
        open={dialogOpen}
        modifier={selectedModifier}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
        onCreateOption={createOption}
        onUpdateOption={updateOption}
        onDeleteOption={deleteOption}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(modifierToDelete)}
        onClose={() => setModifierToDelete(null)}
        onConfirm={handleDelete}
        title="حذف معدّل المنتج"
        message={
          modifierToDelete
            ? `هل أنت متأكد من حذف المعدّل "${modifierToDelete.modifier_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف المعدّل"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
