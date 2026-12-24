
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Package,
  ClipboardList,
  CalendarDays,
  Settings2,
} from "lucide-react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";
import Button from "@/components/ui/Button";

import { useRecipeFormData } from "@/hooks/useRecipeFormData";

import type {
  Recipe,
  RecipePayload,
  RecipeIngredientPayload,
} from "@/types/recipe";

interface RecipeFormProps {
  recipe: Recipe | null;
  values: RecipePayload;
  onChange: (values: RecipePayload) => void;
  submitting?: boolean;
}

const emptyIngredient: RecipeIngredientPayload = {
  ingredient_id: 0,
  quantity_required: 0,
  uom_id: 0,
  wastage_percent: 0,
};

export default function RecipeForm({
  recipe,
  values,
  onChange,
  submitting = false,
}: RecipeFormProps) {
  const {
    products,
    variants,
    ingredients,
    units,
    loading,
    variantsLoading,
    error,
    variantsError,
    fetchVariants,
    clearVariants,
  } = useRecipeFormData();

  const [selectedProductId, setSelectedProductId] =
    useState<number>(recipe?.variant?.product_id ?? 0);

  // تحميل متغيرات المنتج عند فتح نموذج التعديل
  useEffect(() => {
    const productId = recipe?.variant?.product_id;

    if (productId) {
      setSelectedProductId(productId);
      void fetchVariants(productId);
    }
  }, [recipe, fetchVariants]);

  // تحديث حقول الوصفة
  function updateField<K extends keyof RecipePayload>(
    key: K,
    value: RecipePayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  // اختيار المنتج
  function handleProductChange(productId: number) {
    setSelectedProductId(productId);

    // عند تغيير المنتج يجب اختيار متغير جديد
    updateField("variant_id", 0);

    clearVariants();

    if (productId > 0) {
      void fetchVariants(productId);
    }
  }

  // إضافة مكون جديد
  function handleAddIngredient() {
    updateField("ingredients", [
      ...values.ingredients,
      { ...emptyIngredient },
    ]);
  }

  // حذف مكون
  function handleRemoveIngredient(index: number) {
    updateField(
      "ingredients",
      values.ingredients.filter((_, i) => i !== index)
    );
  }

  // تحديث أحد حقول المكون
  function updateIngredient(
    index: number,
    key: keyof RecipeIngredientPayload,
    value: number
  ) {
    const updatedIngredients = values.ingredients.map(
      (ingredient, i) =>
        i === index
          ? {
              ...ingredient,
              [key]: value,
            }
          : ingredient
    );

    updateField("ingredients", updatedIngredients);
  }

  const productOptions = products.map((product) => ({
    label: `${product.product_name} (${product.product_code})`,
    value: String(product.product_id),
  }));

  const variantOptions = variants.map((variant) => ({
    label: variant.sku
      ? `${variant.variant_name} (${variant.sku})`
      : variant.variant_name,
    value: String(variant.variant_id),
  }));

  const ingredientOptions = ingredients.map((ingredient) => ({
    label: `${ingredient.ingredient_name} (${ingredient.ingredient_code})`,
    value: String(ingredient.ingredient_id),
  }));

  const unitOptions = units.map((unit) => ({
    label: unit.abbreviation
      ? `${unit.uom_name} (${unit.abbreviation})`
      : unit.uom_name,
    value: String(unit.uom_id),
  }));

  return (
    <div className="space-y-6">
      {/* Loading and Error */}
      {loading && (
        <div className="rounded-lg border border-border bg-surface-secondary p-4 text-sm text-text-secondary">
          جارٍ تحميل المنتجات والمكونات ووحدات القياس...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-light p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {/* Product Information */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Package size={19} className="text-primary" />
          <h3 className="font-semibold text-foreground">
            المنتج والمتغير
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Product */}
          <Select
            id="recipe-product"
            name="product_id"
            label="المنتج"
            value={
              selectedProductId
                ? String(selectedProductId)
                : ""
            }
            onChange={(event) =>
              handleProductChange(Number(event.target.value))
            }
            options={productOptions}
            placeholder={
              loading
                ? "جارٍ تحميل المنتجات..."
                : "اختر المنتج"
            }
            disabled={submitting || loading}
          />

          {/* Variant */}
          <Select
            id="recipe-variant"
            name="variant_id"
            label="متغير المنتج"
            value={
              values.variant_id
                ? String(values.variant_id)
                : ""
            }
            onChange={(event) =>
              updateField(
                "variant_id",
                Number(event.target.value)
              )
            }
            options={variantOptions}
            placeholder={
              !selectedProductId
                ? "اختر المنتج أولاً"
                : variantsLoading
                  ? "جارٍ تحميل المتغيرات..."
                  : "اختر متغير المنتج"
            }
            disabled={
              submitting ||
              !selectedProductId ||
              variantsLoading
            }
          />
        </div>

        {variantsError && (
          <p className="text-sm text-danger">
            {variantsError}
          </p>
        )}

        {selectedProductId > 0 &&
          !variantsLoading &&
          !variantsError &&
          variants.length === 0 && (
            <p className="rounded-lg bg-warning-light p-3 text-sm text-warning">
              لا توجد متغيرات نشطة لهذا المنتج. أضف متغيرًا نشطًا
              للمنتج أولاً.
            </p>
          )}
      </section>

      {/* Recipe Configuration */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Settings2 size={19} className="text-primary" />
          <h3 className="font-semibold text-foreground">
            إعدادات الوصفة والإنتاج
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Recipe Version */}
          <Input
            id="recipe-version"
            name="recipe_version"
            label="رقم إصدار الوصفة"
            type="number"
            min={1}
            step={1}
            value={String(values.recipe_version)}
            onChange={(event) =>
              updateField(
                "recipe_version",
                Number(event.target.value)
              )
            }
            disabled={submitting}
            required
          />

          {/* Output Quantity */}
          <Input
            id="recipe-output-quantity"
            name="output_quantity"
            label="كمية الإنتاج"
            type="number"
            min={0.0001}
            step="0.0001"
            value={String(values.output_quantity)}
            onChange={(event) =>
              updateField(
                "output_quantity",
                Number(event.target.value)
              )
            }
            placeholder="أدخل كمية الإنتاج"
            disabled={submitting}
            required
          />

          {/* Output Unit */}
          <Select
            id="recipe-output-unit"
            name="output_uom_id"
            label="وحدة كمية الإنتاج"
            value={
              values.output_uom_id
                ? String(values.output_uom_id)
                : ""
            }
            onChange={(event) =>
              updateField(
                "output_uom_id",
                Number(event.target.value)
              )
            }
            options={unitOptions}
            placeholder="اختر وحدة القياس"
            disabled={submitting || loading}
          />

          {/* Effective From */}
          <Input
            id="recipe-effective-from"
            name="effective_from"
            label="تاريخ بداية السريان"
            type="date"
            value={values.effective_from}
            onChange={(event) =>
              updateField("effective_from", event.target.value)
            }
            disabled={submitting}
            required
          />

          {/* Effective To */}
          <Input
            id="recipe-effective-to"
            name="effective_to"
            label="تاريخ نهاية السريان"
            type="date"
            value={values.effective_to ?? ""}
            onChange={(event) =>
              updateField(
                "effective_to",
                event.target.value || null
              )
            }
            disabled={submitting}
          />
        </div>

        <p className="text-xs text-text-muted">
          اترك تاريخ النهاية فارغًا إذا كانت الوصفة سارية دون
          تاريخ انتهاء محدد.
        </p>
      </section>

      {/* Ingredients */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <ClipboardList size={19} className="text-primary" />

            <div>
              <h3 className="font-semibold text-foreground">
                مكونات الوصفة
              </h3>

              <p className="mt-1 text-xs text-text-muted">
                حدد المواد الخام والكميات اللازمة لإنتاج الكمية المحددة.
              </p>
            </div>
          </div>

          <Button
  type="button"
  variant="filter"
  onClick={handleAddIngredient}
  disabled={submitting || loading || ingredients.length === 0}
  className="h-9 px-3"
>
  <Plus size={16} />
  إضافة مكون
</Button>
        </div>

        {values.ingredients.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-secondary/50 p-6 text-center">
            <ClipboardList
              size={28}
              className="mx-auto mb-3 text-text-muted"
            />

            <p className="font-medium text-foreground">
              لم تتم إضافة أي مكونات
            </p>

            <p className="mt-1 text-sm text-text-muted">
              أضف مكونًا واحدًا على الأقل لإنشاء الوصفة.
            </p>

         <Button
  type="button"
  variant="filter"
  onClick={handleAddIngredient}
  disabled={submitting || loading || ingredients.length === 0}
  className="mt-4 h-9 px-3"
>
  <Plus size={16} />
  إضافة أول مكون
</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {values.ingredients.map((ingredient, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h4 className="text-sm font-semibold text-foreground">
                    المكون {index + 1}
                  </h4>

                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(index)}
                    disabled={submitting}
                    aria-label={`حذف المكون ${index + 1}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-danger transition-colors hover:bg-danger-light disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Ingredient */}
                  <Select
                    id={`ingredient-${index}`}
                    name={`ingredients[${index}][ingredient_id]`}
                    label="المادة الخام"
                    value={
                      ingredient.ingredient_id
                        ? String(ingredient.ingredient_id)
                        : ""
                    }
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        "ingredient_id",
                        Number(event.target.value)
                      )
                    }
                    options={ingredientOptions}
                    placeholder="اختر المادة الخام"
                    disabled={submitting || loading}
                  />

                  {/* Required Quantity */}
                  <Input
                    id={`ingredient-quantity-${index}`}
                    name={`ingredients[${index}][quantity_required]`}
                    label="الكمية المطلوبة"
                    type="number"
                    min={0.0001}
                    step="0.0001"
                    value={String(ingredient.quantity_required)}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        "quantity_required",
                        Number(event.target.value)
                      )
                    }
                    placeholder="أدخل الكمية"
                    disabled={submitting}
                    required
                  />

                  {/* Unit */}
                  <Select
                    id={`ingredient-unit-${index}`}
                    name={`ingredients[${index}][uom_id]`}
                    label="وحدة القياس"
                    value={
                      ingredient.uom_id
                        ? String(ingredient.uom_id)
                        : ""
                    }
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        "uom_id",
                        Number(event.target.value)
                      )
                    }
                    options={unitOptions}
                    placeholder="اختر وحدة القياس"
                    disabled={submitting || loading}
                  />

                  {/* Wastage */}
                  <Input
                    id={`ingredient-wastage-${index}`}
                    name={`ingredients[${index}][wastage_percent]`}
                    label="نسبة الهدر (%)"
                    type="number"
                    min={0}
                    max={100}
                    step="0.0001"
                    value={String(ingredient.wastage_percent)}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        "wastage_percent",
                        Number(event.target.value)
                      )
                    }
                    placeholder="0"
                    disabled={submitting}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recipe Status */}
      <section className="rounded-lg border border-border bg-surface-secondary/50 p-4">
        <Checkbox
          name="is_active"
          label="وصفة نشطة"
          description="يمكن استخدام الوصفة النشطة في عمليات الإنتاج."
          checked={values.is_active}
          onChange={(event) =>
            updateField("is_active", event.target.checked)
          }
          disabled={submitting}
        />
      </section>
    </div>
  );
}
