"use client";

import {
  CalendarDays,
  CreditCard,
  FileText,
  Package,
  Receipt,
  Store,
  UserRound,
} from "lucide-react";

import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import type {
  Order,
  OrderStatus,
} from "@/types/order";

interface OrderDetailsProps {
  order: Order;
}

function getStatusLabel(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    DRAFT: "مسودة",
    CONFIRMED: "مؤكد",
    PREPARING: "قيد التحضير",
    READY: "جاهز",
    COMPLETED: "مكتمل",
    CANCELLED: "ملغي",
  };

  return labels[status] ?? status;
}

function getStatusVariant(
  status: OrderStatus
): "success" | "danger" | "warning" | "info" | "neutral" {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "CANCELLED":
      return "danger";
    case "PREPARING":
      return "warning";
    case "READY":
      return "info";
    case "CONFIRMED":
      return "success";
    default:
      return "neutral";
  }
}

function getOrderTypeLabel(type: Order["order_type"]): string {
  const labels = {
    DINE_IN: "داخل المقهى",
    TAKEAWAY: "استلام",
    DELIVERY: "توصيل",
  };

  return labels[type];
}

function formatAmount(value: number | string | null | undefined): string {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-800">
        {value ?? "—"}
      </p>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light text-primary">
          {icon}
        </span>
        <h3 className="text-sm font-semibold text-gray-800">
          {title}
        </h3>
      </div>

      {children}
    </section>
  );
}

export default function OrderDetails({ order }: OrderDetailsProps) {
  const items = order.items ?? [];
  const payments = order.payments ?? [];
  const discounts = order.discounts ?? [];
  const taxes = order.taxes ?? [];

  const cashierName = order.cashier
    ? `${order.cashier.first_name} ${order.cashier.last_name}`
    : "—";

  return (
    <div className="space-y-6" dir="rtl">
      {/* Order header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-4">
        <div className="space-y-1">
          <p className="text-xs text-gray-500">رقم الطلب</p>
          <h2 className="text-lg font-bold text-gray-900">
            {order.order_no}
          </h2>
          <p className="text-xs text-gray-500">
            رقم السجل: {order.order_id}
          </p>
        </div>

        <StatusBadge
          label={getStatusLabel(order.status)}
          variant={getStatusVariant(order.status)}
        />
      </div>

      {/* Basic information */}
      <Section
        title="المعلومات الأساسية"
        icon={<FileText size={17} />}
      >
        <div className="grid grid-cols-1 gap-4 rounded-xl bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="الفرع"
            value={order.branch?.branch_name}
          />

          <DetailItem
            label="نوع الطلب"
            value={getOrderTypeLabel(order.order_type)}
          />

          <DetailItem
            label="تاريخ الطلب"
            value={formatDate(order.ordered_at)}
          />

          <DetailItem
            label="العملة"
            value={order.currency_code}
          />

          <DetailItem
            label="رقم جلسة نقطة البيع"
            value={order.pos_session_id}
          />

          <DetailItem
            label="الجهاز"
            value={order.posSession?.terminal?.terminal_name}
          />
        </div>
      </Section>

      {/* Customer and cashier */}
      <Section
        title="العميل والكاشير"
        icon={<UserRound size={17} />}
      >
        <div className="grid grid-cols-1 gap-4 rounded-xl bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="اسم العميل"
            value={order.customer?.full_name ?? "عميل نقدي"}
          />

          <DetailItem
            label="رقم هاتف العميل"
            value={order.customer?.phone}
          />

          <DetailItem
            label="الكاشير"
            value={cashierName}
          />
        </div>
      </Section>

      {/* Order items */}
      <Section
        title={`عناصر الطلب (${items.length})`}
        icon={<Package size={17} />}
      >
        {items.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500">
            لا توجد عناصر مسجلة لهذا الطلب.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full min-w-[600px] text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-right font-medium">
                    المنتج
                  </th>
                  <th className="px-4 py-3 text-center font-medium">
                    الكمية
                  </th>
                  <th className="px-4 py-3 text-center font-medium">
                    سعر الوحدة
                  </th>
                  <th className="px-4 py-3 text-center font-medium">
                    الخصم
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    الإجمالي
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {items.map((item) => (
                  <tr key={item.order_item_id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">
                        {item.product_name_snapshot}
                      </p>
                      {item.variant_name_snapshot && (
                        <p className="mt-1 text-xs text-gray-500">
                          {item.variant_name_snapshot}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-center text-gray-700">
                      {formatAmount(item.quantity)}
                    </td>

                    <td className="px-4 py-3 text-center text-gray-700">
                      {formatAmount(item.unit_price_tx)}
                    </td>

                    <td className="px-4 py-3 text-center text-gray-700">
                      {formatAmount(item.discount_tx)}
                    </td>

                    <td className="px-4 py-3 text-left font-semibold text-gray-800">
                      {formatAmount(item.line_total_tx)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* Discounts */}
      {discounts.length > 0 && (
        <Section
          title="الخصومات"
          icon={<Receipt size={17} />}
        >
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-right font-medium">
                    نوع الخصم
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    المبلغ
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {discounts.map((discount) => (
                  <tr key={discount.order_discount_id}>
                    <td className="px-4 py-3 text-gray-700">
                      {discount.coupon_id
                        ? `قسيمة رقم ${discount.coupon_id}`
                        : discount.discount_id
                          ? `خصم رقم ${discount.discount_id}`
                          : "خصم"}
                    </td>
                    <td className="px-4 py-3 text-left font-medium text-gray-800">
                      {formatAmount(discount.amount_tx)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {/* Taxes */}
      {taxes.length > 0 && (
        <Section
          title="الضرائب"
          icon={<Receipt size={17} />}
        >
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3 text-right font-medium">
                    رقم الضريبة
                  </th>
                  <th className="px-4 py-3 text-center font-medium">
                    المبلغ الخاضع
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    مبلغ الضريبة
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {taxes.map((tax) => (
                  <tr key={tax.order_tax_id}>
                    <td className="px-4 py-3 text-gray-700">
                      {tax.tax_rate_id}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-700">
                      {formatAmount(tax.taxable_amount_tx)}
                    </td>
                    <td className="px-4 py-3 text-left font-medium text-gray-800">
                      {formatAmount(tax.tax_amount_tx)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {/* Financial summary */}
      <Section
        title="الملخص المالي"
        icon={<Receipt size={17} />}
      >
        <div className="space-y-3 rounded-xl bg-gray-50 p-4">
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-gray-600">المجموع الفرعي</span>
            <span className="font-medium text-gray-800">
              {formatAmount(order.subtotal_tx)} {order.currency_code}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-gray-600">الخصومات</span>
            <span className="font-medium text-gray-800">
              {formatAmount(order.discount_tx)} {order.currency_code}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-gray-600">الضرائب</span>
            <span className="font-medium text-gray-800">
              {formatAmount(order.tax_tx)} {order.currency_code}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-gray-600">رسوم التوصيل</span>
            <span className="font-medium text-gray-800">
              {formatAmount(order.delivery_fee_tx)} {order.currency_code}
            </span>
          </div>

          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between gap-3">
              <span className="font-semibold text-gray-900">
                الإجمالي النهائي
              </span>
              <span className="text-lg font-bold text-primary">
                {formatAmount(order.total_tx)} {order.currency_code}
              </span>
            </div>
          </div>
        </div>
      </Section>

      {/* Payments */}
      <Section
        title={`المدفوعات (${payments.length})`}
        icon={<CreditCard size={17} />}
      >
        {payments.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500">
            لا توجد مدفوعات مسجلة لهذا الطلب.
          </p>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <div
                key={payment.payment_id}
                className="rounded-xl border border-gray-100 bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {payment.payment_method}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(payment.paid_at)}
                    </p>
                  </div>

                  <p className="font-bold text-gray-900">
                    {formatAmount(payment.amount_tx)} {payment.currency_code}
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-2">
                  <DetailItem
                    label="حالة الدفع"
                    value={payment.status}
                  />
                  <DetailItem
                    label="مرجع العملية"
                    value={payment.transaction_reference}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Notes */}
      {order.notes && (
        <Section
          title="ملاحظات الطلب"
          icon={<Store size={17} />}
        >
          <p className="rounded-xl bg-gray-50 p-4 text-sm leading-7 text-gray-700">
            {order.notes}
          </p>
        </Section>
      )}

      {/* Completion information */}
      {(order.completed_at || order.cancelled_at) && (
        <div className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
          {order.completed_at && (
            <DetailItem
              label="تاريخ الإكمال"
              value={formatDate(order.completed_at)}
            />
          )}

          {order.cancelled_at && (
            <DetailItem
              label="تاريخ الإلغاء"
              value={formatDate(order.cancelled_at)}
            />
          )}
        </div>
      )}
    </div>
  );
}
