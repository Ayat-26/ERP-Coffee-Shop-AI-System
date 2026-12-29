"use client";

import {
  Hash,
  Store,
  UserRound,
  CalendarDays,
  ShoppingBag,
  CreditCard,
  Receipt,
  Percent,
  Calculator,
  Monitor,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import LoadingState from "@/components/dashboard/shared/LoadingState";

import type { Order, OrderStatus } from "@/types/order";

interface OrderDialogProps {
  open: boolean;
  order: Order | null;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
}

function getStatusLabel(status: OrderStatus) {
  const labels: Record<string, string> = {
    DRAFT: "مسودة",
    PENDING: "قيد الانتظار",
    CONFIRMED: "مؤكد",
    PREPARING: "قيد التحضير",
    READY: "جاهز",
    COMPLETED: "مكتمل",
    DELIVERED: "تم التوصيل",
    CANCELLED: "ملغي",
    REJECTED: "مرفوض",
  };

  return labels[String(status).toUpperCase()] ?? "غير معروف";
}
function getStatusVariant(
  status: OrderStatus
): "success" | "danger" | "warning" | "info" | "neutral" {
  const variants: Record<
    OrderStatus,
    "success" | "danger" | "warning" | "info" | "neutral"
  > = {
    DRAFT: "neutral",
    CONFIRMED: "info",
    PREPARING: "warning",
    READY: "info",
    COMPLETED: "success",
    CANCELLED: "danger",
  };

  return variants[status];
}

function getOrderTypeLabel(type: Order["order_type"]) {
  const labels = {
    DINE_IN: "محلي",
    TAKEAWAY: "سفري",
    DELIVERY: "توصيل",
  };

  return labels[type];
}

function toEnglishDigits(value: number | string): string {
  return String(value).replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

    const arabicIndex = arabicDigits.indexOf(digit);

    if (arabicIndex !== -1) return String(arabicIndex);

    const persianIndex = persianDigits.indexOf(digit);

    if (persianIndex !== -1) return String(persianIndex);

    return digit;
  });
}

function formatAmount(
  amount: number | string,
  currency: string
) {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${currency}`;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB-u-nu-latn", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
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

export default function OrderDialog({
  open,
  order,
  loading = false,
  error = null,
  onClose,
}: OrderDialogProps) {
  const currency = order?.currency_code ?? "";

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={(event) => event.preventDefault()}
      title="تفاصيل الطلب"
      cancelLabel="إغلاق"
      showSubmit={false}
      size="xl"
    >
      {loading ? (
        <LoadingState message="جارٍ تحميل تفاصيل الطلب..." />
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      ) : order ? (
        <div className="space-y-6">
          {/* Order Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Receipt size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {order.order_no}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  رقم الطلب: {toEnglishDigits(order.order_id)}
                </p>
              </div>
            </div>

            <StatusBadge
              label={getStatusLabel(order.status)}
              variant={getStatusVariant(order.status)}
            />
          </div>

          {/* General Information */}
          <section className="space-y-3">
            <h3 className="font-bold text-foreground">
              المعلومات الأساسية
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoItem
                icon={<Hash size={16} />}
                label="رقم الطلب"
                value={order.order_no}
              />

              <InfoItem
                icon={<Store size={16} />}
                label="الفرع"
                value={order.branch?.branch_name ?? "—"}
              />

              <InfoItem
                icon={<UserRound size={16} />}
                label="العميل"
                value={order.customer?.full_name ?? "عميل نقدي"}
              />

              <InfoItem
                icon={<UserRound size={16} />}
                label="الكاشير"
                value={
                  order.cashier
                    ? `${order.cashier.first_name} ${order.cashier.last_name}`
                    : "—"
                }
              />

              <InfoItem
                icon={<ShoppingBag size={16} />}
                label="نوع الطلب"
                value={getOrderTypeLabel(order.order_type)}
              />

              <InfoItem
                icon={<CalendarDays size={16} />}
                label="تاريخ الطلب"
                value={formatDate(order.ordered_at)}
              />

              <InfoItem
                icon={<Monitor size={16} />}
                label="جهاز نقطة البيع"
                value={
                  order.posSession?.terminal?.terminal_name ?? "—"
                }
              />

              <InfoItem
                icon={<Hash size={16} />}
                label="رقم جلسة نقطة البيع"
                value={order.pos_session_id ?? "—"}
              />
            </div>
          </section>

          {/* Order Items */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground">
                المنتجات
              </h3>

              <span className="text-xs text-text-muted">
                {order.items?.length ?? 0} منتج
              </span>
            </div>

            {order.items && order.items.length > 0 ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-right">
                    <thead className="bg-accent-light">
                      <tr>
                        <th className="px-3 py-3 text-xs font-semibold text-text-secondary">
                          المنتج
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-semibold text-text-secondary">
                          الكمية
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-semibold text-text-secondary">
                          سعر الوحدة
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-semibold text-text-secondary">
                          الإجمالي
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                      {order.items.map((item) => (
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
                            {toEnglishDigits(item.quantity)}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3 text-center text-sm">
                            {formatAmount(
                              item.unit_price_tx,
                              currency
                            )}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3 text-left text-sm font-semibold">
                            {formatAmount(
                              item.line_total_tx,
                              currency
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

          {/* Discounts */}
          {order.discounts && order.discounts.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 font-bold text-foreground">
                <Percent size={18} />
                الخصومات
              </h3>

              <div className="overflow-hidden rounded-lg border border-border">
                {order.discounts.map((discount) => (
                  <div
                    key={discount.order_discount_id}
                    className="flex items-center justify-between gap-3 border-b border-border p-3 last:border-b-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {discount.coupon_id
                          ? `قسيمة رقم ${discount.coupon_id}`
                          : discount.discount_id
                            ? `خصم رقم ${discount.discount_id}`
                            : "خصم"}
                      </p>
                    </div>

                    <span className="whitespace-nowrap text-sm font-semibold text-danger">
                      -{formatAmount(discount.amount_tx, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Taxes */}
          {order.taxes && order.taxes.length > 0 && (
            <section className="space-y-3">
              <h3 className="flex items-center gap-2 font-bold text-foreground">
                <Calculator size={18} />
                الضرائب
              </h3>

              <div className="overflow-hidden rounded-lg border border-border">
                {order.taxes.map((tax) => (
                  <div
                    key={tax.order_tax_id}
                    className="flex items-center justify-between gap-3 border-b border-border p-3 last:border-b-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        ضريبة رقم {tax.tax_rate_id}
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        المبلغ الخاضع للضريبة:{" "}
                        {formatAmount(
                          tax.taxable_amount_tx,
                          currency
                        )}
                      </p>
                    </div>

                    <span className="whitespace-nowrap text-sm font-semibold text-foreground">
                      {formatAmount(tax.tax_amount_tx, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Financial Summary */}
          <section className="space-y-3">
            <h3 className="font-bold text-foreground">
              الملخص المالي
            </h3>

            <div className="space-y-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  المجموع الفرعي
                </span>

                <span className="font-medium text-foreground">
                  {formatAmount(order.subtotal_tx, currency)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  الخصومات
                </span>

                <span className="font-medium text-danger">
                  -{formatAmount(order.discount_tx, currency)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  الضرائب
                </span>

                <span className="font-medium text-foreground">
                  {formatAmount(order.tax_tx, currency)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  رسوم التوصيل
                </span>

                <span className="font-medium text-foreground">
                  {formatAmount(order.delivery_fee_tx, currency)}
                </span>
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-foreground">
                    الإجمالي النهائي
                  </span>

                  <span className="text-lg font-bold text-primary">
                    {formatAmount(order.total_tx, currency)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Payments */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 font-bold text-foreground">
              <CreditCard size={18} />
              المدفوعات
            </h3>

            {order.payments && order.payments.length > 0 ? (
              <div className="overflow-hidden rounded-lg border border-border">
                {order.payments.map((payment) => (
                  <div
                    key={payment.payment_id}
                    className="space-y-2 border-b border-border p-3 last:border-b-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {payment.payment_method}
                      </span>

                      <span className="font-bold text-foreground">
                        {formatAmount(
                          payment.amount_tx,
                          payment.currency_code
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 text-xs text-text-muted">
                      <span>
  حالة الدفع: {{
    COMPLETED: "مكتمل",
    PENDING: "قيد الانتظار",
    FAILED: "فاشل",
    REFUNDED: "مسترد",
    CANCELLED: "ملغي",
  }[payment.status.toUpperCase()] ?? "غير معروف"}
</span>

                      <span>
                        {formatDate(payment.paid_at)}
                      </span>
                    </div>

                    {payment.transaction_reference && (
                      <p className="break-all text-xs text-text-muted">
                        مرجع العملية:{" "}
                        {payment.transaction_reference}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-border p-4 text-center text-sm text-text-muted">
                لا توجد مدفوعات مسجلة لهذا الطلب.
              </p>
            )}
          </section>

          {/* Notes */}
          {order.notes && (
            <section className="space-y-2">
              <h3 className="font-bold text-foreground">
                ملاحظات الطلب
              </h3>

              <p className="whitespace-pre-wrap rounded-lg border border-border bg-surface-secondary p-4 text-sm leading-7 text-text-secondary">
                {order.notes}
              </p>
            </section>
          )}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-text-muted">
          لم يتم تحديد طلب لعرض تفاصيله.
        </p>
      )}
    </FormDialog>
  );
}
