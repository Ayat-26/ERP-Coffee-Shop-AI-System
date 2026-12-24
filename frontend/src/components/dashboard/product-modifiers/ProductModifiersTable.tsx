"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Power,
  SlidersHorizontal,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  ProductModifier,
  ProductModifierPagination,
  ModifierType,
} from "@/types/product-modifier";

interface ProductModifiersTableProps {
  modifiers: ProductModifier[];
  pagination: ProductModifierPagination;
  onView: (modifier: ProductModifier) => void;
  onEdit: (modifier: ProductModifier) => void;
  onDelete: (modifier: ProductModifier) => void;
  onToggleStatus: (modifier: ProductModifier) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

const modifierTypeLabels: Record<ModifierType, string> = {
  OPTION: "خيارات",
  ADDON: "إضافات",
  SIZE: "الأحجام",
  MILK: "نوع الحليب",
  SUGAR: "مستوى السكر",
};

export default function ProductModifiersTable({
  modifiers,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: ProductModifiersTableProps) {
  const columns = [
    {
      key: "modifier_name",
      title: "اسم المعدّل",
      render: (modifier: ProductModifier) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <SlidersHorizontal size={17} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {modifier.modifier_name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              {modifier.is_required
                ? "معدّل مطلوب"
                : "معدّل اختياري"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "modifier_type",
      title: "نوع المعدّل",
      render: (modifier: ProductModifier) => (
        <span className="inline-flex rounded-md bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-secondary">
          {modifierTypeLabels[modifier.modifier_type] ??
            modifier.modifier_type}
        </span>
      ),
    },
    {
      key: "options_count",
      title: "الخيارات",
      align: "center" as const,
      render: (modifier: ProductModifier) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {modifier.options_count ?? modifier.options?.length ?? 0}
        </span>
      ),
    },
    {
      key: "products_count",
      title: "المنتجات المرتبطة",
      align: "center" as const,
      render: (modifier: ProductModifier) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {modifier.products_count ?? 0}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (modifier: ProductModifier) => (
        <StatusBadge
          label={modifier.is_active ? "نشط" : "غير نشط"}
          variant={modifier.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <DataTable
        columns={columns}
        data={modifiers}
        getRowKey={(modifier) => modifier.modifier_id}
        loading={loading}
        emptyTitle="لا توجد معدّلات"
        emptyDescription="لم يتم العثور على معدّلات مطابقة للبحث أو الفلاتر المحددة."
        actions={(modifier) => (
          <TableActions
            actions={[
              {
                label: "عرض المعدّل",
                icon: <Eye size={16} />,
                onClick: () => onView(modifier),
                disabled: submitting,
              },
              {
                label: "تعديل المعدّل",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(modifier),
                disabled: submitting,
              },
              {
                label: modifier.is_active
                  ? "تعطيل المعدّل"
                  : "تفعيل المعدّل",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(modifier),
                disabled: submitting,
              },
              {
                label: "حذف المعدّل",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(modifier),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && modifiers.length > 0 && (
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