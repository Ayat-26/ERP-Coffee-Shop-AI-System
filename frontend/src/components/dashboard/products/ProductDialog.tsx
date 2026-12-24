
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  Hash,
  Package,
  Layers3,
  Power,
  FolderTree,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import ProductForm from "./ProductForm";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type {
  Product,
  ProductPayload,
  ProductKind,
} from "@/types/product";

interface ProductDialogProps {
  open: boolean;
  product: Product | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: ProductPayload) => Promise<void>;
}

const emptyValues: ProductPayload = {
  category_id: null,
  product_code: "",
  product_name: "",
  description: null,
  product_kind: "SELLABLE",
  is_active: true,
};

const productKindLabels: Record<ProductKind, string> = {
  SELLABLE: "قابل للبيع",
  SEMI_FINISHED: "نصف مصنع",
  RAW_MATERIAL: "مادة خام",
  SERVICE: "خدمة",
};

export default function ProductDialog({
  open,
  product,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: ProductDialogProps) {
  const [values, setValues] =
    useState<ProductPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (product) {
      setValues({
        category_id: product.category_id ?? null,
        product_code: product.product_code,
        product_name: product.product_name,
        description: product.description ?? null,
        product_kind: product.product_kind,
        is_active: product.is_active,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, product]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isView) return;

    const productName = values.product_name.trim();
    const productCode = values.product_code.trim();

    if (!productName || !productCode) return;

    await onSubmit({
      ...values,
      product_name: productName,
      product_code: productCode,
      description: values.description?.trim() || null,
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
        title="تفاصيل المنتج"
        description="عرض المعلومات الأساسية للمنتج."
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {product && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {product.product_name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  {product.product_code}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم المنتج</span>
                </div>

                <p className="font-semibold text-foreground">
                  {product.product_id}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Power size={16} />
                  <span className="text-xs">الحالة</span>
                </div>

                <StatusBadge
                  label={product.is_active ? "نشط" : "غير نشط"}
                  variant={product.is_active ? "success" : "danger"}
                />
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Package size={16} />
                  <span className="text-xs">نوع المنتج</span>
                </div>

                <p className="font-semibold text-foreground">
                  {productKindLabels[product.product_kind]}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <FolderTree size={16} />
                  <span className="text-xs">التصنيف</span>
                </div>

                <p className="font-semibold text-foreground">
                  {product.category?.category_name ?? "بدون تصنيف"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4 sm:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Layers3 size={16} />
                  <span className="text-xs">عدد المتغيرات</span>
                </div>

                <p className="font-semibold text-foreground">
                  {product.variants_count ?? 0}
                </p>
              </div>
            </div>

            {product.description && (
              <div className="rounded-lg border border-border p-4">
                <p className="mb-2 text-xs text-text-muted">
                  وصف المنتج
                </p>

                <p className="whitespace-pre-wrap text-sm leading-6 text-text-secondary">
                  {product.description}
                </p>
              </div>
            )}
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
      title={isEdit ? "تعديل المنتج" : "إضافة منتج جديد"}
      description={
        isEdit
          ? "قم بتحديث بيانات المنتج ثم احفظ التغييرات."
          : "أدخل البيانات الأساسية للمنتج الجديد."
      }
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة المنتج"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={
        !values.product_name.trim() ||
        !values.product_code.trim()
      }
      size="md"
    >
      <ProductForm
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}
