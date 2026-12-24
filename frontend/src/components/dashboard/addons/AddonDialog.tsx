
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  Hash,
  DollarSign,
  Power,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import AddonForm from "./AddonForm";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type {
  Addon,
  AddonPayload,
} from "@/types/addon";

interface AddonDialogProps {
  open: boolean;
  addon: Addon | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: AddonPayload) => Promise<void>;
}

const emptyValues: AddonPayload = {
  addon_name: "",
  price: 0,
  is_active: true,
};

export default function AddonDialog({
  open,
  addon,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: AddonDialogProps) {
  const [values, setValues] = useState<AddonPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (addon) {
      setValues({
        addon_name: addon.addon_name,
        price: Number(addon.price),
        is_active: addon.is_active,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, addon]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const addonName = values.addon_name.trim();

    if (
      !addonName ||
      !Number.isFinite(values.price) ||
      values.price < 0 ||
      isView
    ) {
      return;
    }

    await onSubmit({
      ...values,
      addon_name: addonName,
      price: Number(values.price),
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
        title="تفاصيل الإضافة"
        description="عرض المعلومات الأساسية للإضافة."
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {addon && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {addon.addon_name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  تفاصيل الإضافة
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم الإضافة</span>
                </div>

                <p className="font-semibold text-foreground">
                  {addon.addon_id}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Power size={16} />
                  <span className="text-xs">الحالة</span>
                </div>

                <StatusBadge
                  label={addon.is_active ? "نشط" : "غير نشط"}
                  variant={addon.is_active ? "success" : "danger"}
                />
              </div>

              <div className="rounded-lg border border-border p-4 sm:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <DollarSign size={16} />
                  <span className="text-xs">سعر الإضافة</span>
                </div>

                <p className="font-semibold text-foreground">
                  {Number(addon.price).toFixed(4)}
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  سعر موحد لجميع المنتجات المرتبطة بهذه الإضافة.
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
      title={isEdit ? "تعديل الإضافة" : "إضافة جديدة"}
      description={
        isEdit
          ? "قم بتحديث بيانات الإضافة ثم احفظ التغييرات."
          : "أدخل بيانات الإضافة الجديدة."
      }
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={
        !values.addon_name.trim() ||
        !Number.isFinite(values.price) ||
        values.price < 0
      }
      size="md"
    >
      <AddonForm
        addon={addon}
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}
