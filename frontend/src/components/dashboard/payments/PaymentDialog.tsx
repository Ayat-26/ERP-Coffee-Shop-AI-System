"use client";

import {
  Hash,
  Store,
  UserRound,
  CalendarDays,
  Receipt,
  CreditCard,
  Wallet,
  Banknote,
  ArrowLeftRight,
  Clock,
  RotateCcw,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import LoadingState from "@/components/dashboard/shared/LoadingState";

import type { Payment } from "@/types/payment";

interface PaymentDialogProps {
  open: boolean;
  payment: Payment | null;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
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

function getPaymentMethodLabel(method: string) {
  const labels: Record<string, string> = {
    CASH: "نقدي",
    CARD: "بطاقة",
    BANK_TRANSFER: "تحويل بنكي",
    WALLET: "محفظة إلكترونية",
    OTHER: "أخرى",
  };

  return labels[method] ?? method;
}

function getPaymentStatusLabel(status: string) {
  const labels: Record<string, string> = {
    PENDING: "قيد الانتظار",
    COMPLETED: "مكتملة",
    FAILED: "فاشلة",
    CANCELLED: "ملغاة",
    REFUNDED: "مستردة",
    PARTIALLY_REFUNDED: "مستردة جزئيًا",
  };

  return labels[status] ?? status;
}

function getPaymentStatusVariant(
  status: string
): "success" | "danger" | "warning" | "info" | "neutral" {
  const variants: Record<
    string,
    "success" | "danger" | "warning" | "info" | "neutral"
  > = {
    PENDING: "warning",
    COMPLETED: "success",
    FAILED: "danger",
    CANCELLED: "neutral",
    REFUNDED: "info",
    PARTIALLY_REFUNDED: "warning",
  };

  return variants[status] ?? "neutral";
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

export default function PaymentDialog({
  open,
  payment,
  loading = false,
  error = null,
  onClose,
}: PaymentDialogProps) {
  const currency = payment?.currency_code ?? "";

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={(event) => event.preventDefault()}
      title="تفاصيل الدفعة"
      cancelLabel="إغلاق"
      showSubmit={false}
      size="xl"
    >
      {loading ? (
        <LoadingState message="جارٍ تحميل تفاصيل الدفعة..." />
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      ) : payment ? (
        <div className="space-y-6">
          {/* Payment Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Receipt size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  دفعة رقم #{payment.payment_id}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  رقم الطلب: {payment.order?.order_no ?? `#${payment.order_id}`}
                </p>
              </div>
            </div>

            <StatusBadge
              label={getPaymentStatusLabel(payment.status)}
              variant={getPaymentStatusVariant(payment.status)}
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
                label="رقم الدفعة"
                value={`#${payment.payment_id}`}
              />

              <InfoItem
                icon={<Receipt size={16} />}
                label="رقم الطلب"
                value={payment.order?.order_no ?? `#${payment.order_id}`}
              />

              <InfoItem
                icon={<Store size={16} />}
                label="الفرع"
                value={payment.order?.branch?.branch_name ?? "—"}
              />

              <InfoItem
                icon={<CreditCard size={16} />}
                label="طريقة الدفع"
                value={getPaymentMethodLabel(payment.payment_method)}
              />

              <InfoItem
                icon={<CalendarDays size={16} />}
                label="تاريخ الدفع"
                value={formatDate(payment.paid_at)}
              />

              <InfoItem
                icon={<UserRound size={16} />}
                label="مستلم الدفعة"
                value={
                  payment.receiver
                    ? `${payment.receiver.first_name} ${payment.receiver.last_name}`
                    : "—"
                }
              />

              <InfoItem
                icon={<UserRound size={16} />}
                label="العميل"
                value={payment.order?.customer?.full_name ?? "عميل نقدي"}
              />

              <InfoItem
                icon={<Clock size={16} />}
                label="رقم الوردية"
                value={payment.shift_id ?? "—"}
              />
            </div>
          </section>

          {/* Financial Information */}
          <section className="space-y-3">
            <h3 className="font-bold text-foreground">
              المعلومات المالية
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoItem
                icon={<Banknote size={16} />}
                label="مبلغ الدفعة"
                value={formatAmount(payment.amount_tx, currency)}
              />

              <InfoItem
                icon={<Wallet size={16} />}
                label="المبلغ بالعملة الأساسية"
                value={formatAmount(payment.amount_base, currency)}
              />

              <InfoItem
                icon={<ArrowLeftRight size={16} />}
                label="سعر الصرف"
                value={payment.exchange_rate_to_base}
              />

              <InfoItem
                icon={<Wallet size={16} />}
                label="الحساب النقدي"
                value={
                  payment.cashAccount?.cash_name ??
                  (payment.cash_account_id
                    ? `حساب رقم ${payment.cash_account_id}`
                    : "—")
                }
              />

              {payment.bank_account_id !== null && (
                <InfoItem
                  icon={<CreditCard size={16} />}
                  label="الحساب البنكي"
                  value={`حساب رقم ${payment.bank_account_id}`}
                />
              )}
            </div>
          </section>

          {/* Transaction Reference */}
          <section className="space-y-3">
            <h3 className="font-bold text-foreground">
              مرجع العملية
            </h3>

            <div className="rounded-lg border border-border bg-surface-secondary p-4">
              <p className="mb-2 text-xs text-text-muted">
                الرقم المرجعي للمعاملة
              </p>

              <p className="break-all text-sm font-semibold text-foreground">
                {payment.transaction_reference ?? "لا يوجد مرجع للعملية"}
              </p>
            </div>
          </section>

          {/* Refunds */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 font-bold text-foreground">
              <RotateCcw size={18} />
              الاستردادات
            </h3>

            {payment.refunds && payment.refunds.length > 0 ? (
              <div className="overflow-hidden rounded-lg border border-border">
                {payment.refunds.map((refund) => (
                  <div
                    key={refund.refund_id}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3 last:border-b-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        استرداد رقم #{refund.refund_id}
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        الحالة: {refund.status}
                      </p>
                    </div>

                    <span className="whitespace-nowrap text-sm font-semibold text-danger">
                      {formatAmount(refund.amount_tx, currency)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-border p-4 text-center text-sm text-text-muted">
                لا توجد استردادات مرتبطة بهذه الدفعة.
              </p>
            )}
          </section>

          {/* Order Information */}
          {payment.order && (
            <section className="space-y-3">
              <h3 className="font-bold text-foreground">
                معلومات الطلب المرتبط
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoItem
                  icon={<Receipt size={16} />}
                  label="رقم الطلب"
                  value={payment.order.order_no}
                />

                <InfoItem
                  icon={<CalendarDays size={16} />}
                  label="حالة الطلب"
                  value={payment.order.status}
                />

                <InfoItem
                  icon={<UserRound size={16} />}
                  label="الكاشير"
                  value={
                    payment.order.cashier
                      ? `${payment.order.cashier.first_name} ${payment.order.cashier.last_name}`
                      : "—"
                  }
                />

                <InfoItem
                  icon={<Wallet size={16} />}
                  label="إجمالي الطلب"
                  value={
                    payment.order.total_tx !== undefined
                      ? formatAmount(
                          payment.order.total_tx,
                          payment.order.currency_code
                        )
                      : "—"
                  }
                />
              </div>
            </section>
          )}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-text-muted">
          لم يتم تحديد دفعة لعرض تفاصيلها.
        </p>
      )}
    </FormDialog>
  );
}