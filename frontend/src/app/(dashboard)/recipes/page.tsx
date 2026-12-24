
"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import RecipesStats from "@/components/dashboard/recipes/RecipesStats";
import RecipesTable from "@/components/dashboard/recipes/RecipesTable";
import RecipeDialog from "@/components/dashboard/recipes/RecipeDialog";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { useRecipes } from "@/hooks/useRecipes";

import type {
  Recipe,
  RecipePayload,
} from "@/types/recipe";

export default function RecipesPage() {
  const {
    recipes,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refetch,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    toggleRecipeStatus,
  } = useRecipes();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedRecipe, setSelectedRecipe] =
    useState<Recipe | null>(null);

  const [recipeToDelete, setRecipeToDelete] =
    useState<Recipe | null>(null);

  const [actionError, setActionError] = useState("");

  // فتح نافذة إنشاء وصفة
  function handleCreate() {
    setActionError("");
    setSelectedRecipe(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // فتح نافذة تعديل وصفة
  function handleEdit(recipe: Recipe) {
    setActionError("");
    setSelectedRecipe(recipe);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  // فتح نافذة عرض تفاصيل الوصفة
  function handleView(recipe: Recipe) {
    setActionError("");
    setSelectedRecipe(recipe);
    setDialogMode("view");
    setDialogOpen(true);
  }

  // إنشاء وصفة أو تحديثها
  async function handleSubmit(payload: RecipePayload) {
    setActionError("");

    try {
      if (selectedRecipe) {
        await updateRecipe(
          selectedRecipe.recipe_id,
          payload
        );
      } else {
        await createRecipe(payload);
      }

      setDialogOpen(false);
      setSelectedRecipe(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات الوصفة."
      );

      throw err;
    }
  }

  // حذف وصفة
  async function handleDelete() {
    if (!recipeToDelete) return;

    setActionError("");

    try {
      await deleteRecipe(recipeToDelete.recipe_id);
      setRecipeToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف الوصفة."
      );
    }
  }

  // تفعيل أو تعطيل الوصفة
  async function handleToggleStatus(recipe: Recipe) {
    setActionError("");

    try {
      await toggleRecipeStatus(recipe);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة الوصفة."
      );
    }
  }

  // إغلاق نافذة الوصفة
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedRecipe(null);
    setDialogMode("create");
    setActionError("");
  }

  // إعادة تعيين الفلاتر
  function handleResetFilters() {
    updateFilters({
      search: "",
      status: "all",
      variant_id: undefined,
      page: 1,
    });
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="وصفات المنتجات"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة وصفة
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
            onClick={() => void refetch()}
            className="font-semibold underline underline-offset-4"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && recipes.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل وصفات المنتجات..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <RecipesStats stats={stats} />

          {/* Filters */}
          <TableFilters title="قائمة الوصفات">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <Input
                id="recipe-search"
                name="search"
                type="search"
                label="البحث عن وصفة"
                hideLabel
                value={filters.search ?? ""}
                onChange={(event) =>
                  updateFilters({
                    search: event.target.value,
                    page: 1,
                  })
                }
                placeholder="ابحث باسم المنتج..."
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
                  { label: "نشطة", value: "active" },
                  { label: "غير نشطة", value: "inactive" },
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

          {/* Recipes Table */}
          <RecipesTable
            recipes={recipes}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setRecipeToDelete}
            onToggleStatus={handleToggleStatus}
           onPageChange={(page: number) => {
  updateFilters({ page });
}}
            submitting={submitting}
            loading={loading}
          />
        </>
      )}

      {/* Create / Edit / View Dialog */}
      <RecipeDialog
        open={dialogOpen}
        recipe={selectedRecipe}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(recipeToDelete)}
        onClose={() => setRecipeToDelete(null)}
        onConfirm={handleDelete}
        title="حذف الوصفة"
        message={
          recipeToDelete
            ? `هل أنت متأكد من حذف وصفة المنتج "${
                recipeToDelete.variant?.product?.product_name ??
                recipeToDelete.variant?.variant_name ??
                "هذا المنتج"
              }"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف الوصفة"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
