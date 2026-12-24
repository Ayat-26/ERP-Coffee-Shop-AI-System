
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Power,
  Tags,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  ProductVariant,
  ProductVariantPagination,
} from "@/types/product-variant";

interface ProductVariantsTableProps {
  variants: ProductVariant[];
  pagination: ProductVariantPagination;
  onView: (variant: ProductVariant) => void;
  onEdit: (variant: ProductVariant) => void;
  onPrices: (variant: ProductVariant) => void;
  onDelete: (variant: ProductVariant) => void;
  onToggleStatus: (variant: ProductVariant) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

export default function ProductVariantsTable({
  variants,
  pagination,
  onView,
  onEdit,
  onPrices,
  onDelete,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: ProductVariantsTableProps) {
  const columns = [
    {
      key: "variant_name",
      title: "اسم المتغير",
      render: (variant: ProductVariant) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Tags size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {variant.variant_name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              #{variant.variant_id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "sku",
      title: "رمز SKU",
      render: (variant: ProductVariant) => (
        <span className="break-all text-sm text-text-secondary">
          {variant.sku || "—"}
        </span>
      ),
    },
    {
      key: "barcode",
      title: "الباركود",
      render: (variant: ProductVariant) => (
        <span className="break-all text-sm text-text-secondary">
          {variant.barcode || "—"}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (variant: ProductVariant) => (
        <StatusBadge
          label={variant.is_active ? "نشط" : "غير نشط"}
          variant={variant.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <DataTable
        columns={columns}
        data={variants}
        getRowKey={(variant) => variant.variant_id}
        loading={loading}
        emptyTitle="لا توجد متغيرات"
        emptyDescription="لم تتم إضافة متغيرات لهذا المنتج حتى الآن."
        actions={(variant) => (
          <TableActions
            actions={[
              {
                label: "عرض المتغير",
                icon: <Eye size={16} />,
                onClick: () => onView(variant),
                disabled: submitting,
              },
              {
                label: "تعديل المتغير",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(variant),
                disabled: submitting,
              },
              {
                label: "إدارة الأسعار",
                icon: <Tags size={16} />,
                onClick: () => onPrices(variant),
                disabled: submitting,
              },
              {
                label: variant.is_active
                  ? "تعطيل المتغير"
                  : "تفعيل المتغير",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(variant),
                disabled: submitting,
              },
              {
                label: "حذف المتغير",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(variant),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && variants.length > 0 && (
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
