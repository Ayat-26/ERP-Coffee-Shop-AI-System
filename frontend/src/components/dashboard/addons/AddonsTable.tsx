
"use client";

import { Eye, Pencil, Trash2, Power, Package } from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  Addon,
  AddonPagination,
} from "@/types/addon";

interface AddonsTableProps {
  addons: Addon[];
  pagination: AddonPagination;
  onView: (addon: Addon) => void;
  onEdit: (addon: Addon) => void;
  onDelete: (addon: Addon) => void;
  onToggleStatus: (addon: Addon) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

export default function AddonsTable({
  addons,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: AddonsTableProps) {
  const columns = [
    {
      key: "addon_name",
      title: "اسم الإضافة",
      render: (addon: Addon) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Package size={17} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {addon.addon_name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              رقم الإضافة: {addon.addon_id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      title: "السعر",
      align: "center" as const,
      render: (addon: Addon) => (
        <span className="font-semibold text-foreground">
          {Number(addon.price).toFixed(4)}
        </span>
      ),
    },
    {
      key: "products_count",
      title: "المنتجات المرتبطة",
      align: "center" as const,
      render: (addon: Addon) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {addon.products_count ?? 0}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (addon: Addon) => (
        <StatusBadge
          label={addon.is_active ? "نشط" : "غير نشط"}
          variant={addon.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      {/* Addons Table / Mobile Cards */}
      <DataTable
        columns={columns}
        data={addons}
        getRowKey={(addon) => addon.addon_id}
        loading={loading}
        emptyTitle="لا توجد إضافات"
        emptyDescription="لم يتم العثور على إضافات مطابقة للبحث أو الفلاتر المحددة."
        actions={(addon) => (
          <TableActions
            actions={[
              {
                label: "عرض الإضافة",
                icon: <Eye size={16} />,
                onClick: () => onView(addon),
                disabled: submitting,
              },
              {
                label: "تعديل الإضافة",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(addon),
                disabled: submitting,
              },
              {
                label: addon.is_active
                  ? "تعطيل الإضافة"
                  : "تفعيل الإضافة",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(addon),
                disabled: submitting,
              },
              {
                label: "حذف الإضافة",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(addon),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {/* Pagination */}
      {!loading && addons.length > 0 && (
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
