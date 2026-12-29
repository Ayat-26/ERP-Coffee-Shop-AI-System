
"use client";

import {
  Eye,
  Pencil,
  Truck,
  User,
  MapPin,
  Package,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  Delivery,
  DeliveryPagination,
  DeliveryStatus,
} from "@/types/delivery";

interface DeliveriesTableProps {
  deliveries: Delivery[];
  pagination: DeliveryPagination;
  onView: (delivery: Delivery) => void;
  onEdit: (delivery: Delivery) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

const statusConfig: Record<
  DeliveryStatus,
  {
    label: string;
    variant: "success" | "danger" | "warning" | "info" | "neutral";
  }
> = {
  PENDING: {
    label: "قيد الانتظار",
    variant: "warning",
  },
  ASSIGNED: {
    label: "تم تعيين مندوب",
    variant: "info",
  },
  PICKED_UP: {
    label: "تم استلام الطلب",
    variant: "info",
  },
  ON_THE_WAY: {
    label: "في الطريق",
    variant: "warning",
  },
  DELIVERED: {
    label: "تم التوصيل",
    variant: "success",
  },
  FAILED: {
    label: "فشل التوصيل",
    variant: "danger",
  },
  CANCELLED: {
    label: "ملغي",
    variant: "neutral",
  },
};

const numberFormatter = new Intl.NumberFormat("en-US");

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return dateFormatter.format(date);
}

function formatTime(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return timeFormatter.format(date);
}

export default function DeliveriesTable({
  deliveries,
  pagination,
  onView,
  onEdit,
  onPageChange,
  submitting = false,
  loading = false,
}: DeliveriesTableProps) {
  const columns = [
    {
      key: "delivery_id",
      title: "رقم التوصيل",
      render: (delivery: Delivery) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Truck size={19} />
          </div>

          <div className="min-w-0">
            <p
              className="truncate font-semibold text-foreground"
              dir="rtl"
            >
              #{numberFormatter.format(delivery.delivery_id)}
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              {delivery.order?.order_no ?? "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "customer",
      title: "العميل",
      render: (delivery: Delivery) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {delivery.order?.customer?.full_name ?? "—"}
          </p>
          <p className="mt-0.5 text-xs text-text-muted" dir="rtl">
            {delivery.order?.customer?.phone ?? "—"}
          </p>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (delivery: Delivery) => (
        <span className="text-sm text-text-secondary">
          {delivery.order?.branch?.branch_name ?? "—"}
        </span>
      ),
    },
    {
      key: "address",
      title: "عنوان التوصيل",
      render: (delivery: Delivery) => (
        <div className="flex min-w-0 items-start gap-1.5">
          <MapPin
            size={15}
            className="mt-0.5 shrink-0 text-text-muted"
          />
          <div className="min-w-0">
            <p className="truncate text-sm text-text-secondary">
              {delivery.address?.label || "العنوان"}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-text-muted">
              {delivery.address?.address_text ?? "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "delivery_person",
      title: "مندوب التوصيل",
      render: (delivery: Delivery) => (
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-text-secondary">
            <User size={16} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {delivery.delivery_personnel?.full_name ?? "غير معين"}
            </p>
            <p className="mt-0.5 text-xs text-text-muted" dir="rtl">
              {delivery.delivery_personnel?.phone ?? "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "ordered_at",
      title: "تاريخ الطلب",
      render: (delivery: Delivery) => (
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground" dir="rtl">
            {formatDate(delivery.order?.ordered_at)}
          </p>
          <p className="mt-0.5 text-xs text-text-muted" dir="rtl">
            {formatTime(delivery.order?.ordered_at)}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      render: (delivery: Delivery) => {
        const config = statusConfig[delivery.status];

        return (
          <StatusBadge
            label={config.label}
            variant={config.variant}
          />
        );
      },
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <DataTable
        columns={columns}
        data={deliveries}
        getRowKey={(delivery) => delivery.delivery_id}
        loading={loading}
        emptyTitle="لا توجد عمليات توصيل"
        emptyDescription="لم يتم العثور على عمليات توصيل مطابقة للبحث أو الفلاتر المحددة."
        actions={(delivery) => (
          <TableActions
            actions={[
              {
                label: "عرض التوصيل",
                icon: <Eye size={16} />,
                onClick: () => onView(delivery),
                disabled: submitting,
              },
              {
                label: "تعديل التوصيل",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(delivery),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && deliveries.length > 0 && (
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
