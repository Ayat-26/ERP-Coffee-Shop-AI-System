
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  BookOpen,
  Hash,
  Layers3,
  CalendarDays,
  Package,
  Power,
  AlertCircle,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import RecipeForm from "./RecipeForm";

import { recipesService } from "@/services/recipes.service";

import type {
  Recipe,
  RecipePayload,
} from "@/types/recipe";

interface RecipeDialogProps {
  open: boolean;
  recipe: Recipe | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: RecipePayload) => Promise<void>;
}

const emptyValues: RecipePayload = {
  variant_id: 0,
  recipe_version: 1,
  output_quantity: 1,
  output_uom_id: 0,
  effective_from: new Date().toISOString().split("T")[0],
  effective_to: null,
  is_active: true,
  ingredients: [],
};

export default function RecipeDialog({
  open,
  recipe,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: RecipeDialogProps) {
  const [values, setValues] = useState<RecipePayload>(emptyValues);

  const [recipeDetails, setRecipeDetails] =
    useState<Recipe | null>(null);

  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const isView = mode === "view";
  const isEdit = mode === "edit";

  // تحميل تفاصيل الوصفة عند فتح العرض أو التعديل
  useEffect(() => {
    let mounted = true;

    async function loadRecipeDetails() {
      if (!open || !recipe || mode === "create") {
        setRecipeDetails(null);
        setDetailsError("");
        return;
      }

      try {
        setLoadingDetails(true);
        setDetailsError("");

        const response = await recipesService.getById(
          recipe.recipe_id
        );

        if (!mounted) return;

        const details = response.data;

        setRecipeDetails(details);

        setValues({
          variant_id: details.variant_id,
          recipe_version: details.recipe_version,
          output_quantity: Number(details.output_quantity),
          output_uom_id: details.output_uom_id,
          effective_from: details.effective_from,
          effective_to: details.effective_to,
          is_active: details.is_active,
          ingredients: (details.ingredients ?? []).map((item) => ({
            ingredient_id: item.ingredient_id,
            quantity_required: Number(item.quantity_required),
            uom_id: item.uom_id,
            wastage_percent: Number(item.wastage_percent),
          })),
        });
      } catch (error) {
        if (!mounted) return;

        setDetailsError(
          error instanceof Error
            ? error.message
            : "تعذر تحميل تفاصيل الوصفة."
        );
      } finally {
        if (mounted) {
          setLoadingDetails(false);
        }
      }
    }

    if (open) {
      if (mode === "create") {
        setValues(emptyValues);
        setRecipeDetails(null);
        setDetailsError("");
      } else {
        void loadRecipeDetails();
      }
    }

    return () => {
      mounted = false;
    };
  }, [open, recipe, mode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isView || !values.variant_id || !values.output_uom_id) {
      return;
    }

    if (values.ingredients.length === 0) {
      return;
    }

    await onSubmit(values);
  }

  function handleClose() {
    if (submitting || loadingDetails) return;

    setValues(emptyValues);
    setRecipeDetails(null);
    setDetailsError("");

    onClose();
  }

  const displayedRecipe = recipeDetails ?? recipe;

  return (
    <FormDialog
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      title={
        isView
          ? "تفاصيل الوصفة"
          : isEdit
            ? "تعديل الوصفة"
            : "إضافة وصفة جديدة"
      }
      description={
        isView
          ? "عرض تفاصيل وصفة المنتج ومكوناتها."
          : isEdit
            ? "قم بتحديث بيانات الوصفة ومكوناتها."
            : "أدخل بيانات المنتج ومكونات وصفته."
      }
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة الوصفة"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={
        !values.variant_id ||
        !values.output_uom_id ||
        values.ingredients.length === 0 ||
        loadingDetails
      }
      cancelLabel={isView ? "إغلاق" : "إلغاء"}
      showSubmit={!isView}
      size="xl"
    >
      <div className="space-y-5">
        {/* Details Loading */}
        {loadingDetails && (
          <div className="flex items-center justify-center gap-3 rounded-lg border border-border bg-surface-secondary p-6">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="text-sm text-text-secondary">
              جارٍ تحميل تفاصيل الوصفة...
            </span>
          </div>
        )}

        {/* Details Error */}
        {detailsError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-danger/20 bg-danger-light p-4 text-sm text-danger"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{detailsError}</p>
          </div>
        )}

        {/* View Mode */}
        {isView && !loadingDetails && !detailsError && displayedRecipe && (
          <div className="space-y-5">
            {/* Recipe Header */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <BookOpen size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-foreground">
                  {displayedRecipe.variant?.product?.product_name ??
                    "منتج غير محدد"}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  {displayedRecipe.variant?.variant_name ??
                    "متغير غير محدد"}
                </p>
              </div>

              <StatusBadge
                label={displayedRecipe.is_active ? "نشطة" : "غير نشطة"}
                variant={
                  displayedRecipe.is_active ? "success" : "danger"
                }
              />
            </div>

            {/* Recipe Information */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم الوصفة</span>
                </div>

                <p className="font-semibold text-foreground">
                  {displayedRecipe.recipe_id}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Layers3 size={16} />
                  <span className="text-xs">رقم الإصدار</span>
                </div>

                <p className="font-semibold text-foreground">
                  V{displayedRecipe.recipe_version}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Package size={16} />
                  <span className="text-xs">كمية الإنتاج</span>
                </div>

                <p className="font-semibold text-foreground">
                  {displayedRecipe.output_quantity}{" "}
                  {displayedRecipe.output_unit?.abbreviation ??
                    displayedRecipe.output_unit?.uom_name ??
                    ""}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Power size={16} />
                  <span className="text-xs">الحالة</span>
                </div>

                <StatusBadge
                  label={displayedRecipe.is_active ? "نشطة" : "غير نشطة"}
                  variant={
                    displayedRecipe.is_active ? "success" : "danger"
                  }
                />
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <CalendarDays size={16} />
                  <span className="text-xs">تاريخ البداية</span>
                </div>

                <p className="font-semibold text-foreground">
                  {displayedRecipe.effective_from}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <CalendarDays size={16} />
                  <span className="text-xs">تاريخ النهاية</span>
                </div>

                <p className="font-semibold text-foreground">
                  {displayedRecipe.effective_to ?? "بدون تاريخ نهاية"}
                </p>
              </div>
            </div>

            {/* Recipe Ingredients */}
            <div className="overflow-hidden rounded-xl border border-border">
              <div className="border-b border-border bg-surface-secondary px-4 py-3">
                <h4 className="font-semibold text-foreground">
                  مكونات الوصفة
                </h4>

                <p className="mt-1 text-xs text-text-muted">
                  {displayedRecipe.ingredients?.length ?? 0} مكون
                </p>
              </div>

              {displayedRecipe.ingredients?.length ? (
                <div className="divide-y divide-border">
                  {displayedRecipe.ingredients.map((item, index) => (
                    <div
                      key={item.recipe_ingredient_id ?? `${item.ingredient_id}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-3 p-4"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">
                          {item.ingredient?.ingredient_name ??
                            `المكون #${item.ingredient_id}`}
                        </p>

                        <p className="mt-1 text-xs text-text-muted">
                          {item.ingredient?.ingredient_code ?? ""}
                        </p>
                      </div>

                      <div className="text-left">
                        <p className="font-semibold text-foreground">
                          {item.quantity_required}{" "}
                          {item.unit?.abbreviation ??
                            item.unit?.uom_name ??
                            ""}
                        </p>

                        <p className="mt-1 text-xs text-text-muted">
                          هدر: {item.wastage_percent}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="p-5 text-center text-sm text-text-muted">
                  لا توجد مكونات مسجلة لهذه الوصفة.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Create / Edit Mode */}
        {!isView && !loadingDetails && !detailsError && (
          <RecipeForm
            recipe={recipeDetails}
            values={values}
            onChange={setValues}
            submitting={submitting}
          />
        )}
      </div>
    </FormDialog>
  );
}
