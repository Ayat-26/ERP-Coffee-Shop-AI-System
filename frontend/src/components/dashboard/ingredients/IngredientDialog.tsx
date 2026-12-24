
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  Hash,
  Package,
  Ruler,
  Power,
  Warehouse,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import IngredientForm from "./IngredientForm";

import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type {
  Ingredient,
  IngredientPayload,
} from "@/types/ingredient";

interface IngredientDialogProps {
  open: boolean;
  ingredient: Ingredient | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: IngredientPayload) => Promise<void>;
}

const emptyValues: IngredientPayload = {
  ingredient_code: "",
  ingredient_name: "",
  stock_uom_id: 0,
  minimum_quantity: 0,
  is_active: true,
};

export default function IngredientDialog({
  open,
  ingredient,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: IngredientDialogProps) {
  const [values, setValues] =
    useState<IngredientPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (ingredient) {
      setValues({
        ingredient_code: ingredient.ingredient_code,
        ingredient_name: ingredient.ingredient_name,
        stock_uom_id: ingredient.stock_uom_id,
        minimum_quantity: Number(ingredient.minimum_quantity),
        is_active: ingredient.is_active,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, ingredient]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isView || !values.ingredient_name.trim()) return;

    if (!values.ingredient_code.trim()) return;

    if (!values.stock_uom_id) return;

    await onSubmit({
      ...values,
      ingredient_code: values.ingredient_code.trim(),
      ingredient_name: values.ingredient_name.trim(),
      minimum_quantity: Number(values.minimum_quantity),
    });
  }

  function handleClose() {
    if (submitting) return;

    setValues(emptyValues);
    onClose();
  }

  if (isView) {
    return (
      <FormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title="تفاصيل المكون"
        description="عرض المعلومات الأساسية للمكون."
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {ingredient && (
          <div className="space-y-5">
            {/* رأس تفاصيل المكون */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Package size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {ingredient.ingredient_name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  رمز المكون: {ingredient.ingredient_code}
                </p>
              </div>
            </div>

            {/* تفاصيل المكون */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم المكون</span>
                </div>

                <p className="font-semibold text-foreground">
                  {ingredient.ingredient_id}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Power size={16} />
                  <span className="text-xs">الحالة</span>
                </div>

                <StatusBadge
                  label={ingredient.is_active ? "نشط" : "غير نشط"}
                  variant={ingredient.is_active ? "success" : "danger"}
                />
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Ruler size={16} />
                  <span className="text-xs">وحدة القياس</span>
                </div>

                <p className="font-semibold text-foreground">
                  {ingredient.stockUnit?.uom_name ?? "غير محددة"}
                </p>

                {ingredient.stockUnit?.abbreviation && (
                  <p className="mt-1 text-xs text-text-muted">
                    {ingredient.stockUnit.abbreviation}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Warehouse size={16} />
                  <span className="text-xs">
                    الحد الأدنى للمخزون
                  </span>
                </div>

                <p className="font-semibold text-foreground">
                  {Number(
                    ingredient.minimum_quantity
                  ).toLocaleString("en-US")}
                </p>
              </div>
            </div>
          </div>
        )}
      </FormDialog>
    );
  }

  return (
    <FormDialog
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      title={isEdit ? "تعديل المكون" : "إضافة مكون جديد"}
      description={
        isEdit
          ? "قم بتحديث بيانات المكون ثم احفظ التغييرات."
          : "أدخل بيانات المكون الجديد."
      }
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة المكون"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={
        !values.ingredient_code.trim() ||
        !values.ingredient_name.trim() ||
        !values.stock_uom_id
      }
      size="md"
    >
      <IngredientForm
        ingredient={ingredient}
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}
