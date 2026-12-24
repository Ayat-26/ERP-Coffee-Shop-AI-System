
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ListChecks,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import type {
  ProductModifierOption,
  ProductModifierOptionPayload,
} from "@/types/product-modifier";

interface ProductModifierOptionsProps {
  modifierId: number;
  options: ProductModifierOption[];
  submitting?: boolean;
  readOnly?: boolean;
  onCreate: (
    modifierId: number,
    payload: ProductModifierOptionPayload
  ) => Promise<unknown>;
  onUpdate: (
    modifierId: number,
    optionId: number,
    payload: ProductModifierOptionPayload
  ) => Promise<unknown>;
  onDelete: (
    modifierId: number,
    optionId: number
  ) => Promise<unknown>;
}

interface OptionFormValues {
  option_name: string;
  price_delta: string;
  is_default: boolean;
}

const emptyValues: OptionFormValues = {
  option_name: "",
  price_delta: "0",
  is_default: false,
};

export default function ProductModifierOptions({
  modifierId,
  options,
  submitting = false,
  readOnly = false,
  onCreate,
  onUpdate,
  onDelete,
}: ProductModifierOptionsProps) {
  const [values, setValues] =
    useState<OptionFormValues>(emptyValues);

  const [editingOptionId, setEditingOptionId] =
    useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [optionToDelete, setOptionToDelete] =
    useState<ProductModifierOption | null>(null);

  const [localSubmitting, setLocalSubmitting] =
    useState(false);

  const [formError, setFormError] = useState("");

  const isBusy = submitting || localSubmitting;

  useEffect(() => {
    if (!showForm) {
      setValues(emptyValues);
      setEditingOptionId(null);
      setFormError("");
    }
  }, [showForm]);

  function updateField<K extends keyof OptionFormValues>(
    key: K,
    value: OptionFormValues[K]
  ) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleAdd() {
    setEditingOptionId(null);
    setValues(emptyValues);
    setFormError("");
    setShowForm(true);
  }

  function handleEdit(option: ProductModifierOption) {
    setEditingOptionId(option.option_id);

    setValues({
      option_name: option.option_name,
      price_delta: String(option.price_delta ?? 0),
      is_default: option.is_default,
    });

    setFormError("");
    setShowForm(true);
  }

  function handleCancel() {
    if (isBusy) return;

    setShowForm(false);
  }

  async function handleSubmit() {
    const optionName = values.option_name.trim();
    const priceDelta = Number(values.price_delta);

    if (!optionName) {
      setFormError("يرجى إدخال اسم الخيار.");
      return;
    }

    if (
      values.price_delta.trim() === "" ||
      !Number.isFinite(priceDelta)
    ) {
      setFormError("يرجى إدخال قيمة سعر صحيحة.");
      return;
    }

    setFormError("");
    setLocalSubmitting(true);

    const payload: ProductModifierOptionPayload = {
      option_name: optionName,
      price_delta: priceDelta,
      is_default: values.is_default,
    };

    try {
      if (editingOptionId !== null) {
        await onUpdate(
          modifierId,
          editingOptionId,
          payload
        );
      } else {
        await onCreate(modifierId, payload);
      }

      setShowForm(false);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "تعذر حفظ الخيار."
      );
    } finally {
      setLocalSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!optionToDelete) return;

    setLocalSubmitting(true);

    try {
      await onDelete(
        modifierId,
        optionToDelete.option_id
      );

      setOptionToDelete(null);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "تعذر حذف الخيار."
      );
    } finally {
      setLocalSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ListChecks size={18} className="text-primary" />

          <h3 className="font-semibold text-foreground">
            خيارات المعدّل
          </h3>

          <span className="rounded-md bg-surface-secondary px-2 py-0.5 text-xs font-medium text-text-secondary">
            {options.length}
          </span>
        </div>

        {!readOnly && (
          <Button
            type="button"
            variant="filter"
            onClick={handleAdd}
            disabled={isBusy || showForm}
            className="h-9 px-3"
          >
            <Plus size={16} />
            إضافة خيار
          </Button>
        )}
      </div>

      {showForm && !readOnly && (
        <div className="space-y-4 rounded-xl border border-border bg-surface-secondary/50 p-4">
          <h4 className="text-sm font-semibold text-foreground">
            {editingOptionId !== null
              ? "تعديل الخيار"
              : "إضافة خيار جديد"}
          </h4>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="modifier-option-name"
              name="option_name"
              label="اسم الخيار"
              value={values.option_name}
              onChange={(event) =>
                updateField("option_name", event.target.value)
              }
              placeholder="مثال: حجم كبير"
              disabled={isBusy}
              required
              maxLength={150}
            />

            <Input
              id="modifier-option-price"
              name="price_delta"
              label="فرق السعر"
              type="number"
              value={values.price_delta}
              onChange={(event) =>
                updateField("price_delta", event.target.value)
              }
              placeholder="0.00"
              disabled={isBusy}
              step="0.01"
            />
          </div>

          <div className="rounded-lg border border-border bg-surface p-3">
            <Checkbox
              name="is_default"
              label="الخيار الافتراضي"
              description="يتم تحديد هذا الخيار تلقائيًا عند استخدام المعدّل."
              checked={values.is_default}
              onChange={(event) =>
                updateField("is_default", event.target.checked)
              }
              disabled={isBusy}
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="filter"
              onClick={handleCancel}
              disabled={isBusy}
              className="h-9 px-3"
            >
              <X size={16} />
              إلغاء
            </Button>

            <Button
              type="button"
              variant="primary"
              onClick={() => void handleSubmit()}
              loading={isBusy}
              disabled={!values.option_name.trim()}
              className="h-9 px-3"
            >
              <Check size={16} />
              {editingOptionId !== null
                ? "حفظ التعديلات"
                : "إضافة الخيار"}
            </Button>
          </div>
        </div>
      )}

      {options.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface-secondary/40 px-4 py-8 text-center">
          <ListChecks
            size={26}
            className="mx-auto mb-2 text-text-muted"
          />

          <p className="text-sm font-medium text-text-secondary">
            لا توجد خيارات لهذا المعدّل
          </p>

          {!readOnly && (
            <p className="mt-1 text-xs text-text-muted">
              يمكنك إضافة الخيارات التي سيختار منها العميل.
            </p>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="divide-y divide-border">
            {options.map((option) => (
              <div
                key={option.option_id}
                className="flex flex-wrap items-center justify-between gap-3 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                    <ListChecks size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {option.option_name}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-text-muted">
                        فرق السعر:
                      </span>

                      <span
                        dir="ltr"
                        className="text-xs font-semibold text-text-secondary"
                      >
                        {Number(option.price_delta).toFixed(2)}
                      </span>

                      {option.is_default && (
                        <span className="rounded-md bg-success-light px-2 py-0.5 text-xs font-medium text-success">
                          افتراضي
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {!readOnly && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(option)}
                      disabled={isBusy}
                      aria-label={`تعديل ${option.option_name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-surface-secondary hover:text-primary disabled:opacity-50"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setOptionToDelete(option)}
                      disabled={isBusy}
                      aria-label={`حذف ${option.option_name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-danger-light hover:text-danger disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(optionToDelete)}
        onClose={() => {
          if (!isBusy) setOptionToDelete(null);
        }}
        onConfirm={handleDelete}
        title="حذف الخيار"
        message={
          optionToDelete
            ? `هل أنت متأكد من حذف الخيار "${optionToDelete.option_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف الخيار"
        cancelLabel="إلغاء"
        loading={isBusy}
        variant="danger"
      />
    </div>
  );
}
