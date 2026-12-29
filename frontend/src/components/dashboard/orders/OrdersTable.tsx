"use client";

import { Eye } from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  Order,
  OrderPagination,
  OrderStatus,
} from "@/types/order";

interface OrdersTableProps {
  orders: Order[];
  pagination: OrderPagination;
  onView: (order: Order) => void;
  onPageChange: (page: number) => void;
  loading?: boolean;
  submitting?: boolean;
}

function getStatusLabel(status: OrderStatus) {
  const labels: Record<OrderStatus, string> = {
    DRAFT: "مسودة",
    CONFIRMED: "مؤكد",
    PREPARING: "قيد التحضير",
    READY: "جاهز",
    COMPLETED: "مكتمل",
    CANCELLED: "ملغي",
  };

  return labels[status];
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

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function formatAmount(
  amount: number | string,
  currency: string
) {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

  return `${new Intl.NumberFormat("ar-YE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${currency}`;
}

export default function OrdersTable({
  orders,
  pagination,
  onView,
  onPageChange,
  loading = false,
  submitting = false,
}: OrdersTableProps) {
  const columns = [
    {
      key: "order_no",
      title: "رقم الطلب",
      render: (order: Order) => (
        <div className="min-w-0">
          <p className="font-semibold text-foreground">
            {order.order_no}
          </p>

          <p className="mt-1 text-xs text-text-muted">
            #{order.order_id}
          </p>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (order: Order) => (
        <span className="text-sm text-text-secondary">
          {order.branch?.branch_name ?? "—"}
        </span>
      ),
    },
    {
      key: "customer",
      title: "العميل",
      render: (order: Order) => (
        <span className="text-sm text-text-secondary">
          {order.customer?.full_name ?? "عميل نقدي"}
        </span>
      ),
    },
    {
      key: "order_type",
      title: "نوع الطلب",
      render: (order: Order) => (
        <span className="text-sm text-text-secondary">
          {getOrderTypeLabel(order.order_type)}
        </span>
      ),
    },
    {
      key: "total_tx",
      title: "الإجمالي",
      align: "center" as const,
      render: (order: Order) => (
        <span className="whitespace-nowrap font-semibold text-foreground">
          {formatAmount(order.total_tx, order.currency_code)}
        </span>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      render: (order: Order) => (
        <StatusBadge
          label={getStatusLabel(order.status)}
          variant={getStatusVariant(order.status)}
        />
      ),
    },
    {
      key: "ordered_at",
      title: "تاريخ الطلب",
      render: (order: Order) => (
        <span className="whitespace-nowrap text-sm text-text-secondary">
          {formatDate(order.ordered_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      {/* Orders Table / Mobile Cards */}
      <DataTable
        columns={columns}
        data={orders}
        getRowKey={(order) => order.order_id}
        loading={loading}
        emptyTitle="لا توجد طلبات"
        emptyDescription="لم يتم العثور على طلبات مطابقة للبحث أو الفلاتر المحددة."
        actions={(order) => (
          <TableActions
            actions={[
              {
                label: "عرض تفاصيل الطلب",
                icon: <Eye size={16} />,
                onClick: () => onView(order),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {/* Pagination */}
      {!loading && orders.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <Pagination
            currentPage={pagination.current_page}
            totalPages={pagination.last_page}
            totalItems={pagination.total}
            perPage={pagination.per_page}
            onPageChange={onPageChange}
            disabled={submitting}
          />
        </div>
      )}
    </div>
  );
}
