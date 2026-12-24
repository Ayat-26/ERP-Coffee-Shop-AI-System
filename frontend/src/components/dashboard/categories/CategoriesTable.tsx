
"use client";

import { Eye, Pencil, Trash2, Power } from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  ProductCategory,
  CategoryPagination,
} from "@/types/category";

interface CategoriesTableProps {
  categories: ProductCategory[];
  pagination: CategoryPagination;
  onView: (category: ProductCategory) => void;
  onEdit: (category: ProductCategory) => void;
  onDelete: (category: ProductCategory) => void;
  onToggleStatus: (category: ProductCategory) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

export default function CategoriesTable({
  categories,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: CategoriesTableProps) {
  const columns = [
    {
      key: "category_name",
      title: "اسم التصنيف",
      render: (category: ProductCategory) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            {category.parent_category_id ? (
              <span className="text-sm">↳</span>
            ) : (
              <span className="text-sm">▤</span>
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {category.category_name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              {category.parent_category_id
                ? "تصنيف فرعي"
                : "تصنيف رئيسي"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "parent",
      title: "التصنيف الأب",
      render: (category: ProductCategory) => (
        <span className="text-sm text-text-secondary">
          {category.parent?.category_name ?? "—"}
        </span>
      ),
    },
    {
      key: "children_count",
      title: "التصنيفات الفرعية",
      align: "center" as const,
      render: (category: ProductCategory) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {category.children_count ?? 0}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (category: ProductCategory) => (
        <StatusBadge
          label={category.is_active ? "نشط" : "غير نشط"}
          variant={category.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      {/* Categories Table / Mobile Cards */}
      <DataTable
        columns={columns}
        data={categories}
        getRowKey={(category) => category.category_id}
        loading={loading}
        emptyTitle="لا توجد تصنيفات"
        emptyDescription="لم يتم العثور على تصنيفات مطابقة للبحث أو الفلاتر المحددة."
        actions={(category) => (
          <TableActions
            actions={[
              {
                label: "عرض التصنيف",
                icon: <Eye size={16} />,
                onClick: () => onView(category),
                disabled: submitting,
              },
              {
                label: "تعديل التصنيف",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(category),
                disabled: submitting,
              },
              {
                label: category.is_active
                  ? "تعطيل التصنيف"
                  : "تفعيل التصنيف",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(category),
                disabled: submitting,
              },
              {
                label: "حذف التصنيف",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(category),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {/* Pagination - Separate from Table */}
      {!loading && categories.length > 0 && (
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
