
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  CalendarDays,
  Users,
  Armchair,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  Reservation,
  ReservationPagination,
  ReservationStatus,
} from "@/types/reservation";

interface ReservationsTableProps {
  reservations: Reservation[];
  pagination: ReservationPagination;
  onView: (reservation: Reservation) => void;
  onEdit: (reservation: Reservation) => void;
  onDelete: (reservation: Reservation) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

const statusConfig: Record<
  ReservationStatus,
  {
    label: string;
    variant: "success" | "danger" | "warning" | "neutral";
  }
> = {
  PENDING: {
    label: "قيد الانتظار",
    variant: "warning",
  },
  CONFIRMED: {
    label: "مؤكد",
    variant: "success",
  },
  SEATED: {
    label: "تم التسكين",
    variant: "success",
  },
  COMPLETED: {
    label: "مكتمل",
    variant: "neutral",
  },
  CANCELLED: {
    label: "ملغي",
    variant: "danger",
  },
  NO_SHOW: {
    label: "لم يحضر",
    variant: "danger",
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

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return dateFormatter.format(date);
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return timeFormatter.format(date);
}

export default function ReservationsTable({
  reservations,
  pagination,
  onView,
  onEdit,
  onDelete,
  onPageChange,
  submitting = false,
  loading = false,
}: ReservationsTableProps) {
  const columns = [
    {
      key: "reservation_id",
      title: "رقم الحجز",
      render: (reservation: Reservation) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <CalendarDays size={19} />
          </div>

          <div className="min-w-0">
            <p
              className="truncate font-semibold text-foreground"
              dir="rtl"
            >
              #{numberFormatter.format(reservation.reservation_id)}
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              رقم الحجز
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "customer",
      title: "العميل",
      render: (reservation: Reservation) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {reservation.customer?.full_name ?? "—"}
          </p>
          <p className="mt-0.5 text-xs text-text-muted" dir="rtl">
            {reservation.customer?.phone ?? "—"}
          </p>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (reservation: Reservation) => (
        <span className="text-sm text-text-secondary">
          {reservation.branch?.branch_name ?? "—"}
        </span>
      ),
    },
    {
      key: "table",
      title: "الطاولة",
      render: (reservation: Reservation) => (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary">
          <Armchair size={15} />
          <span dir="rtl">
            {reservation.table?.table_code ?? "—"}
          </span>
        </span>
      ),
    },
    {
      key: "guests_count",
      title: "الضيوف",
      align: "center" as const,
      render: (reservation: Reservation) => (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary">
          <Users size={15} />
          <span dir="rtl">
            {numberFormatter.format(reservation.guests_count)}
          </span>
        </span>
      ),
    },
    {
      key: "start_at",
      title: "موعد الحجز",
      render: (reservation: Reservation) => (
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground" dir="rtl">
            {formatDate(reservation.start_at)}
          </p>
          <p className="mt-0.5 text-xs text-text-muted" dir="rtl">
            {formatTime(reservation.start_at)} -{" "}
            {formatTime(reservation.end_at)}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      render: (reservation: Reservation) => {
        const config = statusConfig[reservation.status];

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
        data={reservations}
        getRowKey={(reservation) => reservation.reservation_id}
        loading={loading}
        emptyTitle="لا توجد حجوزات"
        emptyDescription="لم يتم العثور على حجوزات مطابقة للبحث أو الفلاتر المحددة."
        actions={(reservation) => (
          <TableActions
            actions={[
              {
                label: "عرض الحجز",
                icon: <Eye size={16} />,
                onClick: () => onView(reservation),
                disabled: submitting,
              },
              {
                label: "تعديل الحجز",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(reservation),
                disabled: submitting,
              },
              {
                label: "حذف الحجز",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(reservation),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && reservations.length > 0 && (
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
