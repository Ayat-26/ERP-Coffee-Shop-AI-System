
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  Hash,
  Power,
  SlidersHorizontal,
  Asterisk,
  Settings2,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";

import ProductModifierOptions from "./ProductModifierOptions";

import type {
  ModifierType,
  ProductModifier,
  ProductModifierOption,
  ProductModifierOptionPayload,
  ProductModifierPayload,
  ProductModifierUpdatePayload,
} from "@/types/product-modifier";

interface ProductModifierDialogProps {
  open: boolean;
  modifier: ProductModifier | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";

  onClose: () => void;

  onSubmit: (
    payload: ProductModifierPayload | ProductModifierUpdatePayload
  ) => Promise<void>;

  onCreateOption?: (
    modifierId: number,
    payload: ProductModifierOptionPayload
  ) => Promise<unknown>;

  onUpdateOption?: (
    modifierId: number,
    optionId: number,
    payload: ProductModifierOptionPayload
  ) => Promise<unknown>;

  onDeleteOption?: (
    modifierId: number,
    optionId: number
  ) => Promise<unknown>;
}

interface ModifierFormValues {
  modifier_name: string;
  modifier_type: ModifierType;
  is_required: boolean;
  is_active: boolean;
}

const emptyValues: ModifierFormValues = {
  modifier_name: "",
  modifier_type: "OPTION",
  is_required: false,
  is_active: true,
};

const modifierTypeOptions = [
  { label: "خيارات عامة", value: "OPTION" },
  { label: "إضافات", value: "ADDON" },
  { label: "الأحجام", value: "SIZE" },
  { label: "نوع الحليب", value: "MILK" },
  { label: "مستوى السكر", value: "SUGAR" },
];

const modifierTypeLabels: Record<ModifierType, string> = {
  OPTION: "خيارات عامة",
  ADDON: "إضافات",
  SIZE: "الأحجام",
  MILK: "نوع الحليب",
  SUGAR: "مستوى السكر",
};

export default function ProductModifierDialog({
  open,
  modifier,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
  onCreateOption,
  onUpdateOption,
  onDeleteOption,
}: ProductModifierDialogProps) {
  const [values, setValues] =
    useState<ModifierFormValues>(emptyValues);

  const [draftOptions, setDraftOptions] =
    useState<ProductModifierOption[]>([]);

  const isView = mode === "view";
  const isEdit = mode === "edit";
  const isCreate = mode === "create";

  const canManageOptions =
    isEdit &&
    Boolean(modifier) &&
    Boolean(onCreateOption) &&
    Boolean(onUpdateOption) &&
    Boolean(onDeleteOption);

  useEffect(() => {
    if (!open) return;

    if (modifier) {
      setValues({
        modifier_name: modifier.modifier_name,
        modifier_type: modifier.modifier_type,
        is_required: modifier.is_required,
        is_active: modifier.is_active,
      });
    } else {
      setValues(emptyValues);
    }

    setDraftOptions([]);
  }, [open, modifier]);

  function updateField<K extends keyof ModifierFormValues>(
    key: K,
    value: ModifierFormValues[K]
  ) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleClose() {
    if (submitting) return;

    setValues(emptyValues);
    setDraftOptions([]);
    onClose();
  }

  // إضافة خيار مؤقت أثناء إنشاء المعدّل.
  async function handleCreateDraftOption(
    _modifierId: number,
    payload: ProductModifierOptionPayload
  ) {
    const nextId =
      Math.min(
        0,
        ...draftOptions.map((option) => option.option_id)
      ) - 1;

    const newOption: ProductModifierOption = {
      option_id: nextId,
      modifier_id: 0,
      option_name: payload.option_name,
      price_delta: payload.price_delta,
      is_default: payload.is_default,
    };

    setDraftOptions((current) => [
      ...current.map((option) => ({
        ...option,
        is_default: payload.is_default
          ? false
          : option.is_default,
      })),
      newOption,
    ]);
  }

  // تعديل خيار مؤقت أثناء إنشاء المعدّل.
  async function handleUpdateDraftOption(
    _modifierId: number,
    optionId: number,
    payload: ProductModifierOptionPayload
  ) {
    setDraftOptions((current) =>
      current.map((option) => {
        if (option.option_id === optionId) {
          return {
            ...option,
            option_name: payload.option_name,
            price_delta: payload.price_delta,
            is_default: payload.is_default,
          };
        }

        return {
          ...option,
          is_default: payload.is_default
            ? false
            : option.is_default,
        };
      })
    );
  }

  // حذف خيار مؤقت أثناء إنشاء المعدّل.
  async function handleDeleteDraftOption(
    _modifierId: number,
    optionId: number
  ) {
    setDraftOptions((current) =>
      current.filter(
        (option) => option.option_id !== optionId
      )
    );
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const modifierName = values.modifier_name.trim();

    if (!modifierName || isView) return;

    if (isCreate) {
      const payload: ProductModifierPayload = {
        modifier_name: modifierName,
        modifier_type: values.modifier_type,
        is_required: values.is_required,
        is_active: values.is_active,
        options: draftOptions.map((option) => ({
          option_name: option.option_name.trim(),
          price_delta: Number(option.price_delta),
          is_default: option.is_default,
        })),
      };

      await onSubmit(payload);
      return;
    }

    const payload: ProductModifierUpdatePayload = {
      modifier_name: modifierName,
      modifier_type: values.modifier_type,
      is_required: values.is_required,
      is_active: values.is_active,
    };

    await onSubmit(payload);
  }

  if (isView) {
    return (
      <FormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title="تفاصيل معدّل المنتج"
        description="عرض المعلومات الأساسية للمعدّل والخيارات التابعة له."
        cancelLabel="إغلاق"
        showSubmit={false}
        size="lg"
      >
        {modifier && (
          <div className="space-y-5">
            {/* معلومات المعدّل */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary/50 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {modifier.modifier_name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  {modifierTypeLabels[modifier.modifier_type]}
                </p>
              </div>
            </div>

            {/* تفاصيل المعدّل */}
            <div className="space-y-3 rounded-xl border border-border p-4">
              <div className="flex items-center gap-2">
                <Settings2
                  size={18}
                  className="text-primary"
                />

                <h3 className="font-semibold text-foreground">
                  معلومات المعدّل
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface-secondary/40 p-3">
                  <div className="mb-2 flex items-center gap-2 text-text-muted">
                    <Hash size={16} />
                    <span className="text-xs">
                      رقم المعدّل
                    </span>
                  </div>

                  <p className="font-semibold text-foreground">
                    {modifier.modifier_id}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-secondary/40 p-3">
                  <div className="mb-2 flex items-center gap-2 text-text-muted">
                    <SlidersHorizontal size={16} />
                    <span className="text-xs">
                      نوع المعدّل
                    </span>
                  </div>

                  <p className="font-semibold text-foreground">
                    {modifierTypeLabels[modifier.modifier_type]}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-secondary/40 p-3">
                  <div className="mb-2 flex items-center gap-2 text-text-muted">
                    <Power size={16} />
                    <span className="text-xs">
                      الحالة
                    </span>
                  </div>

                  <StatusBadge
                    label={
                      modifier.is_active
                        ? "نشط"
                        : "غير نشط"
                    }
                    variant={
                      modifier.is_active
                        ? "success"
                        : "danger"
                    }
                  />
                </div>

                <div className="rounded-xl border border-border bg-surface-secondary/40 p-3">
                  <div className="mb-2 flex items-center gap-2 text-text-muted">
                    <Asterisk size={16} />
                    <span className="text-xs">
                      نوع الاختيار
                    </span>
                  </div>

                  <p className="font-semibold text-foreground">
                    {modifier.is_required
                      ? "مطلوب"
                      : "اختياري"}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-secondary/40 p-3">
                  <p className="mb-2 text-xs text-text-muted">
                    عدد الخيارات
                  </p>

                  <p className="font-semibold text-foreground">
                    {modifier.options_count ??
                      modifier.options?.length ??
                      0}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-secondary/40 p-3">
                  <p className="mb-2 text-xs text-text-muted">
                    المنتجات المرتبطة
                  </p>

                  <p className="font-semibold text-foreground">
                    {modifier.products_count ?? 0}
                  </p>
                </div>
              </div>
            </div>

            {/* خيارات المعدّل */}
            <ProductModifierOptions
              modifierId={modifier.modifier_id}
              options={modifier.options ?? []}
              readOnly
              onCreate={async () => undefined}
              onUpdate={async () => undefined}
              onDelete={async () => undefined}
            />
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
      title={
        isEdit
          ? "تعديل معدّل المنتج"
          : "إضافة معدّل جديد"
      }
      description={
        isEdit
          ? "قم بتحديث بيانات المعدّل وإدارة خياراته."
          : "أدخل بيانات المعدّل وأضف الخيارات التابعة له."
      }
      submitLabel={
        isEdit
          ? "حفظ التعديلات"
          : "إضافة المعدّل"
      }
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={!values.modifier_name.trim()}
      size="lg"
    >
      <div className="space-y-5">
        {/* البيانات الأساسية */}
        <div className="space-y-4 rounded-xl border border-border p-4">
          <div className="flex items-center gap-2">
            <Settings2
              size={18}
              className="text-primary"
            />

            <h3 className="font-semibold text-foreground">
              البيانات الأساسية
            </h3>
          </div>

          <Input
            id="modifier_name"
            name="modifier_name"
            label="اسم المعدّل"
            type="text"
            value={values.modifier_name}
            onChange={(event) =>
              updateField(
                "modifier_name",
                event.target.value
              )
            }
            placeholder="مثال: حجم المشروب"
            disabled={submitting}
            required
            maxLength={150}
          />

          <Select
            id="modifier_type"
            name="modifier_type"
            label="نوع المعدّل"
            value={values.modifier_type}
            onChange={(event) =>
              updateField(
                "modifier_type",
                event.target.value as ModifierType
              )
            }
            options={modifierTypeOptions}
            disabled={submitting}
            placeholder="اختر نوع المعدّل"
          />
        </div>

        {/* إعدادات المعدّل */}
        <div className="space-y-4 rounded-xl border border-border p-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              size={18}
              className="text-primary"
            />

            <h3 className="font-semibold text-foreground">
              إعدادات المعدّل
            </h3>
          </div>

          <div className="rounded-lg border border-border bg-surface-secondary/50 p-3">
            <Checkbox
              name="is_required"
              label="اختيار المعدّل إلزامي"
              description="يجب على العميل تحديد خيار من هذا المعدّل عند الطلب."
              checked={values.is_required}
              onChange={(event) =>
                updateField(
                  "is_required",
                  event.target.checked
                )
              }
              disabled={submitting}
            />
          </div>

          <div className="rounded-lg border border-border bg-surface-secondary/50 p-3">
            <Checkbox
              name="is_active"
              label="معدّل نشط"
              description="يمكن استخدام المعدّل عند إضافة المنتجات إلى الطلب."
              checked={values.is_active}
              onChange={(event) =>
                updateField(
                  "is_active",
                  event.target.checked
                )
              }
              disabled={submitting}
            />
          </div>
        </div>

        {/* خيارات الإنشاء باستخدام نفس مكوّن الخيارات */}
        {isCreate && (
          <div className="rounded-xl border border-border p-4">
            <ProductModifierOptions
              modifierId={0}
              options={draftOptions}
              submitting={submitting}
              onCreate={handleCreateDraftOption}
              onUpdate={handleUpdateDraftOption}
              onDelete={handleDeleteDraftOption}
            />
          </div>
        )}

        {/* إدارة الخيارات المحفوظة عند التعديل */}
        {canManageOptions && modifier && (
          <div className="rounded-xl border border-border p-4">
            <ProductModifierOptions
              modifierId={modifier.modifier_id}
              options={modifier.options ?? []}
              submitting={submitting}
              onCreate={onCreateOption!}
              onUpdate={onUpdateOption!}
              onDelete={onDeleteOption!}
            />
          </div>
        )}
      </div>
    </FormDialog>
  );
}
