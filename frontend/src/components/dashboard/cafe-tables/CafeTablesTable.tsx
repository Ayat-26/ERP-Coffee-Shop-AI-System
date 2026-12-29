"use client";

import { Eye, Pencil, Trash2, Armchair, Users } from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  CafeTable,
  CafeTablePagination,
  CafeTableStatus,
} from "@/types/cafe-table";

interface CafeTablesTableProps {
  tables: CafeTable[];
  pagination: CafeTablePagination;
  onView: (table: CafeTable) => void;
  onEdit: (table: CafeTable) => void;
  onDelete: (table: CafeTable) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

const statusConfig: Record<
  CafeTableStatus,
  { label: string; variant: "success" | "danger" | "warning" | "neutral" }
> = {
  AVAILABLE: {
    label: "متاحة",
    variant: "success",
  },
  OCCUPIED: {
    label: "مشغولة",
    variant: "danger",
  },
  RESERVED: {
    label: "محجوزة",
    variant: "warning",
  },
  OUT_OF_SERVICE: {
    label: "خارج الخدمة",
    variant: "neutral",
  },
};

const numberFormatter = new Intl.NumberFormat("en-US");

export default function CafeTablesTable({
  tables,
  pagination,
  onView,
  onEdit,
  onDelete,
  onPageChange,
  submitting = false,
  loading = false,
}: CafeTablesTableProps) {
  const columns = [
    {
      key: "table_code",
      title: "رقم الطاولة",
      render: (table: CafeTable) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Armchair size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground" dir="rtl">
              {table.table_code}
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              رقم الطاولة
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (table: CafeTable) => (
        <span className="text-sm text-text-secondary">
          {table.branch?.branch_name ?? "—"}
        </span>
      ),
    },
    {
      key: "capacity",
      title: "السعة",
      align: "center" as const,
      render: (table: CafeTable) => (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary">
          <Users size={15} />
          <span dir="rtl">
            {numberFormatter.format(table.capacity)}
          </span>
        </span>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      render: (table: CafeTable) => {
        const config = statusConfig[table.status];

        return (
          <StatusBadge
            label={config.label}
            variant={config.variant}
          />
        );
      },
    },
    {
      key: "orders_count",
      title: "عدد الطلبات",
      align: "center" as const,
      render: (table: CafeTable) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {numberFormatter.format(table.orders_count ?? 0)}
        </span>
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <DataTable
        columns={columns}
        data={tables}
        getRowKey={(table) => table.table_id}
        loading={loading}
        emptyTitle="لا توجد طاولات"
        emptyDescription="لم يتم العثور على طاولات مطابقة للبحث أو الفلاتر المحددة."
        actions={(table) => (
          <TableActions
            actions={[
              {
                label: "عرض الطاولة",
                icon: <Eye size={16} />,
                onClick: () => onView(table),
                disabled: submitting,
              },
              {
                label: "تعديل الطاولة",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(table),
                disabled: submitting,
              },
              {
                label: "حذف الطاولة",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(table),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && tables.length > 0 && (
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