
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Pencil,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
  X,
} from "lucide-react";

import useProductPrices from "@/hooks/useProductPrices";

import { priceListsService } from "@/services/price-lists.service";

import Button from "@/components/ui/Button";
import FormField from "@/components/dashboard/forms/FormField";
import FormDialog from "@/components/dashboard/forms/FormDialog";

import type { ProductVariant } from "@/types/product-variant";
import type { ProductPrice } from "@/types/product-price";
import type { PriceList } from "@/types/price-list";

interface ProductVariantPricesDialogProps {
  open: boolean;
  variant: ProductVariant | null;
  onClose: () => void;
}

interface PriceFormState {
  price_list_id: string;
  unit_price: string;
}

const initialForm: PriceFormState = {
  price_list_id: "",
  unit_price: "",
};

export default function ProductVariantPricesDialog({
  open,
  variant,
  onClose,
}: ProductVariantPricesDialogProps) {
  const variantId = variant?.variant_id ?? 0;

  const {
    prices,
    loading,
    submitting,
    error,
    refresh,
    createPrice,
    updatePrice,
    deletePrice,
  } = useProductPrices(variantId);

  const [priceLists, setPriceLists] = useState<PriceList[]>([]);
  const [priceListsLoading, setPriceListsLoading] = useState(false);
  const [priceListsError, setPriceListsError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPrice, setEditingPrice] = useState<ProductPrice | null>(null);
  const [form, setForm] = useState<PriceFormState>(initialForm);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setFormOpen(false);
      setEditingPrice(null);
      setForm(initialForm);
      setFormError(null);
      return;
    }

    let cancelled = false;

    const fetchPriceLists = async () => {
      try {
        setPriceListsLoading(true);
        setPriceListsError(null);

        const response = await priceListsService.getAll();

        if (!cancelled) {
          setPriceLists(response.data.items ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setPriceLists([]);
          setPriceListsError(
            err instanceof Error
              ? err.message
              : "حدث خطأ أثناء تحميل قوائم الأسعار.",
          );
        }
      } finally {
        if (!cancelled) {
          setPriceListsLoading(false);
        }
      }
    };

    void fetchPriceLists();

    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open || !variant) {
    return null;
  }

  const handleAdd = () => {
    if (priceLists.length === 0) {
      setFormError("لا توجد قوائم أسعار متاحة لإضافة السعر.");
      return;
    }

    setEditingPrice(null);
    setForm({
      ...initialForm,
      price_list_id: String(priceLists[0].price_list_id),
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleEdit = (price: ProductPrice) => {
    setEditingPrice(price);

    setForm({
      price_list_id: String(price.price_list_id),
      unit_price: String(price.unit_price),
    });

    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const priceListId = Number(form.price_list_id);
    const unitPrice = Number(form.unit_price);

    if (!Number.isSafeInteger(priceListId) || priceListId <= 0) {
      setFormError("اختر قائمة أسعار صحيحة.");
      return;
    }

    if (
      form.unit_price.trim() === "" ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0
    ) {
      setFormError("أدخل سعرًا صحيحًا لا يقل عن صفر.");
      return;
    }

    const selectedListExists = priceLists.some(
      (list) => list.price_list_id === priceListId,
    );

    const isCurrentEditingList =
      editingPrice?.price_list_id === priceListId;

    if (!selectedListExists && !isCurrentEditingList) {
      setFormError("قائمة الأسعار المختارة غير متاحة.");
      return;
    }

    const success = editingPrice
      ? await updatePrice(editingPrice.product_price_id, {
          price_list_id: priceListId,
          unit_price: unitPrice,
        })
      : await createPrice({
          price_list_id: priceListId,
          variant_id: variantId,
          unit_price: unitPrice,
        });

    if (success) {
      setFormOpen(false);
      setEditingPrice(null);
      setForm(initialForm);
      setFormError(null);
    }
  };

  const handleDelete = async (price: ProductPrice) => {
    const confirmed = window.confirm(
      `هل تريد حذف السعر المرتبط بقائمة "${
        price.price_list?.price_list_name ?? price.price_list_id
      }"؟`,
    );

    if (!confirmed) return;

    await deletePrice(price.product_price_id);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingPrice(null);
    setForm(initialForm);
    setFormError(null);
  };

  const availablePriceLists = [...priceLists];

  if (
    editingPrice &&
    !availablePriceLists.some(
      (list) => list.price_list_id === editingPrice.price_list_id,
    )
  ) {
    availablePriceLists.push({
      price_list_id: editingPrice.price_list_id,
      price_list_name:
        editingPrice.price_list?.price_list_name ??
        `قائمة رقم ${editingPrice.price_list_id}`,
      currency_code: editingPrice.price_list?.currency_code ?? "",
      is_default: false,
    });
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        onMouseDown={(event) => {
          if (
            event.target === event.currentTarget &&
            !submitting &&
            !formOpen
          ) {
            onClose();
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="variant-prices-title"
          className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Tags size={20} />
              </div>

              <div>
                <h2
                  id="variant-prices-title"
                  className="text-lg font-bold text-foreground"
                >
                  إدارة أسعار المتغير
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                  {variant.variant_name}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="filter"
              onClick={onClose}
              disabled={submitting || formOpen}
              aria-label="إغلاق"
              className="!h-9 !w-9 !rounded-lg !p-0"
            >
              <X size={18} />
            </Button>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-foreground">
                  قوائم الأسعار
                </h3>

                <p className="mt-1 text-sm text-text-secondary">
                  إجمالي الأسعار المسجلة: {prices.length}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="filter"
                  onClick={() => void refresh()}
                  disabled={loading || submitting}
                  className="!px-3"
                >
                  <RefreshCw size={16} />
                  تحديث
                </Button>

                <Button
                  type="button"
                  onClick={handleAdd}
                  disabled={
                    submitting ||
                    priceListsLoading ||
                    priceLists.length === 0
                  }
                  className="!px-3"
                >
                  <Plus size={16} />
                  إضافة سعر
                </Button>
              </div>
            </div>

            {priceListsLoading && (
              <p className="text-sm text-text-secondary">
                جارٍ تحميل قوائم الأسعار...
              </p>
            )}

            {priceListsError && (
              <div className="rounded-lg border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
                {priceListsError}
              </div>
            )}

            {!priceListsLoading &&
              !priceListsError &&
              priceLists.length === 0 && (
                <div className="rounded-lg border border-warning/20 bg-warning/5 px-4 py-3 text-sm text-text-secondary">
                  لا توجد قوائم أسعار نشطة متاحة لهذه الشركة. لا يمكن إضافة سعر قبل إنشاء قائمة أسعار وتفعيلها.
                </div>
              )}

            {error && (
              <div className="rounded-lg border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-12 text-center text-sm text-text-secondary">
                جارٍ تحميل الأسعار...
              </div>
            ) : prices.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-12 text-center">
                <Tags
                  size={30}
                  className="mx-auto mb-3 text-text-muted"
                />

                <p className="font-medium text-foreground">
                  لا توجد أسعار لهذا المتغير
                </p>

                <p className="mt-1 text-sm text-text-secondary">
                  أضف سعرًا لربط المتغير بإحدى قوائم الأسعار.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[560px] text-right text-sm">
                  <thead className="bg-surface-secondary text-text-secondary">
                    <tr>
                      <th className="px-4 py-3 font-medium">
                        قائمة الأسعار
                      </th>
                      <th className="px-4 py-3 font-medium">العملة</th>
                      <th className="px-4 py-3 font-medium">السعر</th>
                      <th className="px-4 py-3 font-medium">الإجراءات</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {prices.map((price) => (
                      <tr
                        key={price.product_price_id}
                        className="text-foreground"
                      >
                        <td className="px-4 py-3 font-medium">
                          {price.price_list?.price_list_name ??
                            `قائمة رقم ${price.price_list_id}`}
                        </td>

                        <td className="px-4 py-3 text-text-secondary">
                          {price.price_list?.currency_code ?? "—"}
                        </td>

                        <td className="px-4 py-3 font-semibold tabular-nums">
                          {Number(price.unit_price).toLocaleString(
                            "en-US",
                            {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 4,
                            },
                          )}
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="filter"
                              onClick={() => handleEdit(price)}
                              disabled={submitting}
                              aria-label="تعديل السعر"
                              className="!h-9 !w-9 !rounded-lg !p-0"
                            >
                              <Pencil size={16} />
                            </Button>

                            <Button
                              type="button"
                              variant="filter"
                              onClick={() => void handleDelete(price)}
                              disabled={submitting}
                              aria-label="حذف السعر"
                              className="!h-9 !w-9 !rounded-lg !border-transparent !text-danger hover:!border-danger/20 hover:!bg-danger/5"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex justify-end border-t border-border px-5 py-4">
            <Button
              type="button"
              variant="filter"
              onClick={onClose}
              disabled={submitting || formOpen}
            >
              إغلاق
            </Button>
          </div>
        </div>
      </div>

      <FormDialog
        open={formOpen}
        onClose={closeForm}
        onSubmit={handleSubmit}
        title={editingPrice ? "تعديل السعر" : "إضافة سعر جديد"}
        loading={submitting}
        submitLabel={editingPrice ? "حفظ التعديلات" : "إضافة السعر"}
        cancelLabel="إلغاء"
        loadingLabel="جارٍ الحفظ..."
        size="md"
      >
        <FormField
          label="قائمة الأسعار"
          htmlFor="price-list-id"
          required
          error={formError?.includes("قائمة") ? formError : undefined}
          hint="اختر قائمة الأسعار التي تريد ربط السعر بها."
        >
          <select
            id="price-list-id"
            required
            value={form.price_list_id}
            disabled={priceListsLoading || availablePriceLists.length === 0}
            onChange={(event) => {
              setFormError(null);
              setForm((current) => ({
                ...current,
                price_list_id: event.target.value,
              }));
            }}
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="" disabled>
              اختر قائمة الأسعار
            </option>

            {availablePriceLists.map((list) => (
              <option
                key={list.price_list_id}
                value={String(list.price_list_id)}
              >
                {list.price_list_name} ({list.currency_code})
                {list.is_default ? " - افتراضية" : ""}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="سعر الوحدة"
          htmlFor="unit-price"
          required
          error={formError?.includes("سعرًا") ? formError : undefined}
          hint="يمكن إدخال السعر بأربع خانات عشرية."
        >
          <input
            id="unit-price"
            type="number"
            min="0"
            step="0.0001"
            required
            value={form.unit_price}
            onChange={(event) => {
              setFormError(null);
              setForm((current) => ({
                ...current,
                unit_price: event.target.value,
              }));
            }}
            placeholder="0.0000"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent/10"
          />
        </FormField>

        {formError && (
          <p className="text-sm text-danger">{formError}</p>
        )}
      </FormDialog>
    </>
  );
}
