import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/shared/DataTable";

import SectionTitle from "@/components/dashboard/shared/SectionTitle";

import type { RecentOrder } from "@/types/dashboard";

interface RecentOrdersProps {
  orders: RecentOrder[];
  loading?: boolean;
}

function getOrderStatus(status: string) {
  const statuses: Record<string, string> = {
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

  return statuses[status.toUpperCase()] ?? status;
}

function getPaymentStatus(status: string) {
  const statuses: Record<string, string> = {
    paid: "مدفوع",
    unpaid: "غير مدفوع",
    partial: "مدفوع جزئيًا",
    refunded: "مسترد",
  };

  return statuses[status] ?? status;
}

function getStatusClass(status: string) {
  const classes: Record<string, string> = {
    completed: "bg-success-light text-success",
    delivered: "bg-success-light text-success",
    paid: "bg-success-light text-success",
    pending: "bg-warning-light text-warning",
    confirmed: "bg-info-light text-info",
    preparing: "bg-info-light text-info",
    ready: "bg-info-light text-info",
    partial: "bg-warning-light text-warning",
    unpaid: "bg-danger-light text-danger",
    cancelled: "bg-danger-light text-danger",
    rejected: "bg-danger-light text-danger",
    refunded: "bg-surface-secondary text-text-secondary",
  };

  return classes[status] ?? "bg-surface-secondary text-text-secondary";
}

function StatusBadge({
  status,
  label,
}: {
  status: string;
  label: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium ${getStatusClass(status)}`}
    >
      {label}
    </span>
  );
}

function formatDate(date: string | null) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

function formatCurrency(amount: number) {
  return `${new Intl.NumberFormat("ar-YE", {
    maximumFractionDigits: 0,
  }).format(amount)} ر.ي`;
}

const columns: DataTableColumn<RecentOrder>[] = [
  {
    key: "order_number",
    title: "رقم الطلب",
    render: (order) => (
      <span className="font-semibold text-primary">
        {order.order_number || `#${order.order_id}`}
      </span>
    ),
  },
  {
    key: "customer_name",
    title: "العميل",
    render: (order) => order.customer_name || "عميل غير محدد",
  },
  {
    key: "branch_name",
    title: "الفرع",
    render: (order) => order.branch_name || "—",
  },
  {
    key: "total_amount",
    title: "الإجمالي",
    render: (order) => (
      <span className="whitespace-nowrap font-semibold tabular-nums">
        {formatCurrency(order.total_amount)}
      </span>
    ),
  },
  {
    key: "status",
    title: "حالة الطلب",
    render: (order) => (
      <StatusBadge
        status={order.status}
        label={getOrderStatus(order.status)}
      />
    ),
  },
  {
    key: "payment_status",
    title: "حالة الدفع",
    render: (order) => (
      <StatusBadge
        status={order.payment_status}
        label={getPaymentStatus(order.payment_status)}
      />
    ),
  },
  {
    key: "created_at",
    title: "التاريخ",
    render: (order) => (
      <span className="whitespace-nowrap text-xs text-text-secondary">
        {formatDate(order.created_at)}
      </span>
    ),
  },
];

export default function RecentOrders({
  orders,
  loading = false,
}: RecentOrdersProps) {
  return (
    <section className="min-w-0 rounded-lg border border-border bg-surface p-3 sm:p-5">
      <SectionTitle
        title="الطلبات الأخيرة"
        action={
          <span className="text-xs text-text-muted">
            آخر 5 طلبات
          </span>
        }
      />

      <DataTable
        columns={columns}
        data={orders.slice(0, 5)}
        getRowKey={(order) => order.order_id}
        loading={loading}
        emptyTitle="لا توجد طلبات حديثة"
        emptyDescription="ستظهر الطلبات الجديدة هنا عند تسجيلها."
      />
    </section>
  );
}