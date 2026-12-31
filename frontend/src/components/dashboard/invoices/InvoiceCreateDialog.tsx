
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  FilePlus2,
  Search,
  Store,
  UserRound,
  CalendarDays,
  ShoppingBag,
  Receipt,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import { useAvailableInvoiceOrders } from "@/hooks/useAvailableInvoiceOrders";

import type {
  CreateInvoicePayload,
  InvoiceOrder,
} from "@/types/invoice";

interface InvoiceCreateDialogProps {
  open: boolean;
  onClose: () => void;
  submitting?: boolean;
  onSubmit: (payload: CreateInvoicePayload) => Promise<void>;
}

function formatAmount(amount: number | string, currency: string) {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${currency}`;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB-u-nu-latn", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getOrderTypeLabel(type: InvoiceOrder["order_type"]) {
  const labels = {
    DINE_IN: "محلي",
    TAKEAWAY: "سفري",
    DELIVERY: "توصيل",
  };

  return labels[type];
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-border p-3">
      <div className="mb-2 flex items-center gap-2 text-text-muted">
        {icon}
        <span className="text-xs">{label}</span>
      </div>

      <div className="break-words text-sm font-semibold text-foreground">
        {value}
      </div>
    </div>
  );
}

export default function InvoiceCreateDialog({
  open,
  onClose,
  submitting = false,
  onSubmit,
}: InvoiceCreateDialogProps) {
  const {
    orders,
    search,
    setSearch,
    loading,
    error,
    refresh,
  } = useAvailableInvoiceOrders();

  const [selectedOrderId, setSelectedOrderId] = useState<number | "">("");

  useEffect(() => {
    if (open) {
      setSelectedOrderId("");
      setSearch("");
      void refresh();
    }
  }, [open]);

  const selectedOrder = useMemo(
    () =>
      orders.find(
        (order) => order.order_id === Number(selectedOrderId)
      ) ?? null,
    [orders, selectedOrderId]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedOrder) return;

    await onSubmit({
      order_id: selectedOrder.order_id,
    });
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="إنشاء فاتورة جديدة"
      loading={submitting}
      disabled={!selectedOrder}
      submitLabel="إنشاء مسودة الفاتورة"
      loadingLabel="جارٍ إنشاء الفاتورة..."
      size="xl"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-xl border border-primary/15 bg-primary-light p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-primary">
            <FilePlus2 size={21} />
          </div>

          <div>
            <h3 className="font-bold text-foreground">
              إنشاء فاتورة من طلب مؤكد
            </h3>

            <p className="mt-1 text-sm leading-6 text-text-secondary">
              اختاري طلبًا متاحًا لإنشاء مسودة فاتورة مرتبطة به.
              ستُنسخ بيانات المنتجات والمبالغ من الطلب.
            </p>
          </div>
        </div>

        <section className="space-y-3">
          <label
            htmlFor="invoice-order-search"
            className="block text-sm font-semibold text-foreground"
          >
            البحث عن الطلب
          </label>

          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted"
            />

            <input
              id="invoice-order-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحثي برقم الطلب..."
              className="h-11 w-full rounded-lg border border-border bg-surface py-2 pr-10 pl-3 text-sm text-foreground outline-none transition-colors focus:border-primary"
            />
          </div>

          <label
            htmlFor="invoice-order-select"
            className="block text-sm font-semibold text-foreground"
          >
            الطلب المتاح للفوترة
          </label>

          {loading ? (
            <LoadingState message="جارٍ تحميل الطلبات المتاحة..." />
          ) : error ? (
            <div
              role="alert"
              className="space-y-3 rounded-lg border border-danger/20 bg-danger-light p-4"
            >
              <p className="text-sm text-danger">{error}</p>

              <button
                type="button"
                onClick={() => void refresh()}
                className="text-sm font-semibold text-primary underline"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface-secondary p-5 text-center">
              <Receipt
                size={25}
                className="mx-auto mb-2 text-text-muted"
              />

              <p className="text-sm font-semibold text-foreground">
                لا توجد طلبات متاحة للفوترة
              </p>

              <p className="mt-1 text-xs text-text-muted">
                تأكدي من وجود طلبات مؤكدة غير مرتبطة بفواتير.
              </p>
            </div>
          ) : (
            <select
              id="invoice-order-select"
              value={selectedOrderId}
              onChange={(event) =>
                setSelectedOrderId(
                  event.target.value
                    ? Number(event.target.value)
                    : ""
                )
              }
              className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="">اختاري الطلب</option>

              {orders.map((order) => (
                <option key={order.order_id} value={order.order_id}>
                  {order.order_no} — {order.branch?.branch_name ?? "بدون فرع"} —{" "}
                  {formatAmount(order.total_tx, order.currency_code)}
                </option>
              ))}
            </select>
          )}
        </section>

        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} className="text-primary" />

              <h3 className="font-bold text-foreground">
                بيانات الطلب المحدد
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoItem
                icon={<Receipt size={16} />}
                label="رقم الطلب"
                value={selectedOrder.order_no}
              />

              <InfoItem
                icon={<Store size={16} />}
                label="الفرع"
                value={selectedOrder.branch?.branch_name ?? "—"}
              />

              <InfoItem
                icon={<UserRound size={16} />}
                label="العميل"
                value={selectedOrder.customer?.full_name ?? "عميل نقدي"}
              />

              <InfoItem
                icon={<ShoppingBag size={16} />}
                label="نوع الطلب"
                value={getOrderTypeLabel(selectedOrder.order_type)}
              />

              <InfoItem
                icon={<CalendarDays size={16} />}
                label="تاريخ الطلب"
                value={formatDate(selectedOrder.ordered_at)}
              />
            </div>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground">
                  منتجات الطلب
                </h3>

                <span className="text-xs text-text-muted">
                  {selectedOrder.items?.length ?? 0} منتج
                </span>
              </div>

              {selectedOrder.items && selectedOrder.items.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-border">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[480px] text-right">
                      <thead className="bg-accent-light">
                        <tr>
                          <th className="px-3 py-3 text-xs font-semibold text-text-secondary">
                            المنتج
                          </th>

                          <th className="px-3 py-3 text-center text-xs font-semibold text-text-secondary">
                            الكمية
                          </th>

                          <th className="px-3 py-3 text-left text-xs font-semibold text-text-secondary">
                            الإجمالي
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-border">
                        {selectedOrder.items.map((item) => (
                          <tr key={item.order_item_id}>
                            <td className="px-3 py-3">
                              <p className="text-sm font-semibold text-foreground">
                                {item.product_name_snapshot}
                              </p>

                              {item.variant_name_snapshot && (
                                <p className="mt-1 text-xs text-text-muted">
                                  {item.variant_name_snapshot}
                                </p>
                              )}
                            </td>

                            <td className="px-3 py-3 text-center text-sm">
                              {item.quantity}
                            </td>

                            <td className="whitespace-nowrap px-3 py-3 text-left text-sm font-semibold">
                              {formatAmount(
                                item.line_total_tx,
                                selectedOrder.currency_code
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-border p-4 text-center text-sm text-text-muted">
                  لا توجد منتجات في هذا الطلب.
                </p>
              )}
            </section>

            <section className="space-y-3 rounded-xl border border-border bg-surface-secondary p-4">
              <h3 className="font-bold text-foreground">
                الملخص المالي
              </h3>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">المجموع الفرعي</span>

                <span className="font-medium text-foreground">
                  {formatAmount(
                    selectedOrder.subtotal_tx,
                    selectedOrder.currency_code
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">الخصومات</span>

                <span className="font-medium text-danger">
                  -{formatAmount(
                    selectedOrder.discount_tx,
                    selectedOrder.currency_code
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">الضرائب</span>

                <span className="font-medium text-foreground">
                  {formatAmount(
                    selectedOrder.tax_tx,
                    selectedOrder.currency_code
                  )}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">رسوم التوصيل</span>

                <span className="font-medium text-foreground">
                  {formatAmount(
                    selectedOrder.delivery_fee_tx,
                    selectedOrder.currency_code
                  )}
                </span>
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-foreground">
                    الإجمالي النهائي
                  </span>

                  <span className="text-lg font-bold text-primary">
                    {formatAmount(
                      selectedOrder.total_tx,
                      selectedOrder.currency_code
                    )}
                  </span>
                  
                </div>
                
              </div>
              
            </section>
          </div>
        )}
      </div>
    </FormDialog>
  );
}
