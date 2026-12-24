
"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import IngredientsStats from "@/components/dashboard/ingredients/IngredientsStats";
import IngredientsTable from "@/components/dashboard/ingredients/IngredientsTable";
import IngredientDialog from "@/components/dashboard/ingredients/IngredientDialog";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { useIngredients } from "@/hooks/useIngredients";

import type {
  Ingredient,
  IngredientPayload,
} from "@/types/ingredient";

export default function IngredientsPage() {
  const {
    ingredients,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    fetchIngredients,
    createIngredient,
    updateIngredient,
    deleteIngredient,
    toggleIngredientStatus,
  } = useIngredients();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedIngredient, setSelectedIngredient] =
    useState<Ingredient | null>(null);

  const [ingredientToDelete, setIngredientToDelete] =
    useState<Ingredient | null>(null);

  const [actionError, setActionError] = useState("");

  // فتح نافذة إضافة مكون
  function handleCreate() {
    setActionError("");
    setSelectedIngredient(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // فتح نافذة تعديل مكون
  function handleEdit(ingredient: Ingredient) {
    setActionError("");
    setSelectedIngredient(ingredient);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  // فتح نافذة عرض تفاصيل المكون
  function handleView(ingredient: Ingredient) {
    setActionError("");
    setSelectedIngredient(ingredient);
    setDialogMode("view");
    setDialogOpen(true);
  }

  // إضافة أو تعديل مكون
  async function handleSubmit(payload: IngredientPayload) {
    setActionError("");

    try {
      if (selectedIngredient) {
        await updateIngredient(
          selectedIngredient.ingredient_id,
          payload
        );
      } else {
        await createIngredient(payload);
      }

      setDialogOpen(false);
      setSelectedIngredient(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات المكون."
      );

      throw err;
    }
  }

  // حذف مكون
  async function handleDelete() {
    if (!ingredientToDelete) return;

    setActionError("");

    try {
      await deleteIngredient(
        ingredientToDelete.ingredient_id
      );

      setIngredientToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف المكون."
      );
    }
  }

  // تفعيل أو إيقاف المكون
  async function handleToggleStatus(ingredient: Ingredient) {
    setActionError("");

    try {
      await toggleIngredientStatus(ingredient);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة المكون."
      );
    }
  }

  // إغلاق نافذة المكون
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedIngredient(null);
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

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="المكونات"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة مكون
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
            onClick={() => void fetchIngredients()}
            className="font-semibold underline underline-offset-4"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && ingredients.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل المكونات..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <IngredientsStats stats={stats} />

          {/* Filters */}
          <TableFilters title="قائمة المكونات">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <Input
                id="ingredient-search"
                name="search"
                type="search"
                label="البحث عن مكون"
                hideLabel
                value={filters.search ?? ""}
                onChange={(event) =>
                  updateFilters({
                    search: event.target.value,
                    page: 1,
                  })
                }
                placeholder="ابحث باسم المكون أو رمزه..."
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

          {/* Ingredients Table */}
          <IngredientsTable
            ingredients={ingredients}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setIngredientToDelete}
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
      <IngredientDialog
        open={dialogOpen}
        ingredient={selectedIngredient}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(ingredientToDelete)}
        onClose={() => setIngredientToDelete(null)}
        onConfirm={handleDelete}
        title="حذف المكون"
        message={
          ingredientToDelete
            ? `هل أنت متأكد من حذف المكون "${ingredientToDelete.ingredient_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف المكون"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
