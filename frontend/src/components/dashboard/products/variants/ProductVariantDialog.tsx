
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  Hash,
  Barcode,
  Power,
  Banknote,
  LoaderCircle,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import ProductVariantForm from "./ProductVariantForm";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import useProductPrices from "@/hooks/useProductPrices";

import type {
  ProductVariant,
  ProductVariantPayload,
} from "@/types/product-variant";

interface ProductVariantDialogProps {
  open: boolean;
  variant: ProductVariant | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: ProductVariantPayload) => Promise<void>;
}

const emptyValues: ProductVariantPayload = {
  variant_name: "",
  sku: null,
  barcode: null,
  is_active: true,
};

export default function ProductVariantDialog({
  open,
  variant,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: ProductVariantDialogProps) {
  const [values, setValues] =
    useState<ProductVariantPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (variant) {
      setValues({
        variant_name: variant.variant_name,
        sku: variant.sku ?? null,
        barcode: variant.barcode ?? null,
        is_active: variant.is_active,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, variant]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isView) return;

    const variantName = values.variant_name.trim();

    if (!variantName) return;

    await onSubmit({
      ...values,
      variant_name: variantName,
      sku: values.sku?.trim() || null,
      barcode: values.barcode?.trim() || null,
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
        title="تفاصيل المتغير"
        description="عرض بيانات متغير المنتج وأسعاره."
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {variant && (
          <div className="space-y-5">
            {/* بيانات المتغير */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {variant.variant_name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  رقم المتغير: {variant.variant_id}
                </p>
              </div>
            </div>

            {/* تفاصيل المتغير */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رمز SKU</span>
                </div>

                <p className="break-all font-semibold text-foreground">
                  {variant.sku || "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Barcode size={16} />
                  <span className="text-xs">الباركود</span>
                </div>

                <p className="break-all font-semibold text-foreground">
                  {variant.barcode || "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4 sm:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Power size={16} />
                  <span className="text-xs">الحالة</span>
                </div>

                <StatusBadge
                  label={variant.is_active ? "نشط" : "غير نشط"}
                  variant={variant.is_active ? "success" : "danger"}
                />
              </div>
            </div>

            {/* أسعار المتغير */}
            <VariantPricesSection
              variantId={variant.variant_id}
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
      title={isEdit ? "تعديل المتغير" : "إضافة متغير جديد"}
      description={
        isEdit
          ? "قم بتحديث بيانات المتغير ثم احفظ التغييرات."
          : "أدخل بيانات المتغير الجديد للمنتج."
      }
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة المتغير"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={!values.variant_name.trim()}
      size="md"
    >
      <ProductVariantForm
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}

/* قسم عرض أسعار المتغير */
function VariantPricesSection({
  variantId,
}: {
  variantId: number;
}) {
  const {
    prices,
    loading,
    error,
  } = useProductPrices(variantId);

  return (
    <section className="space-y-3 border-t border-border pt-5">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
          <Banknote size={19} />
        </div>

        <div>
          <h3 className="font-bold text-foreground">
            أسعار المتغير
          </h3>

          <p className="text-xs text-text-muted">
            الأسعار المسجلة في قوائم الأسعار
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-secondary p-6 text-sm text-text-muted">
          <LoaderCircle size={18} className="animate-spin" />
          جارٍ تحميل الأسعار...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-danger/20 bg-danger/5 p-4 text-center text-sm text-danger">
          {error}
        </div>
      ) : prices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface-secondary p-6 text-center">
          <Banknote
            size={26}
            className="mx-auto mb-2 text-text-muted"
          />

          <p className="text-sm font-medium text-foreground">
            لا توجد أسعار مسجلة لهذا المتغير
          </p>

          <p className="mt-1 text-xs text-text-muted">
            لم تتم إضافة أي سعر لهذا المتغير حتى الآن.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="flex items-center justify-between bg-surface-secondary px-4 py-3">
            <span className="text-sm font-semibold text-foreground">
              قوائم الأسعار
            </span>

            <span className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary">
              {prices.length} سعر
            </span>
          </div>

          <div className="divide-y divide-border">
            {prices.map((price) => (
              <div
                key={price.product_price_id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {price.price_list?.price_list_name ||
                      `قائمة الأسعار رقم ${price.price_list_id}`}
                  </p>

                  <p className="mt-1 text-xs text-text-muted">
                    العملة:{" "}
                    {price.price_list?.currency_code || "غير محددة"}
                  </p>
                </div>

                <div className="shrink-0 text-left">
                  <p className="font-bold text-primary">
                    {Number(price.unit_price).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 4,
                    })}
                  </p>

                  <p className="mt-1 text-xs text-text-muted">
                    {price.price_list?.currency_code || "YER"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
