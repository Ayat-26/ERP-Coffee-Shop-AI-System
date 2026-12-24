
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Power,
  BookOpen,
  CalendarDays,
  Layers3,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  Recipe,
  RecipePagination,
} from "@/types/recipe";

interface RecipesTableProps {
  recipes: Recipe[];
  pagination: RecipePagination;
  onView: (recipe: Recipe) => void;
  onEdit: (recipe: Recipe) => void;
  onDelete: (recipe: Recipe) => void;
  onToggleStatus: (recipe: Recipe) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

// تنسيق التاريخ حسب توقيت اليمن
function formatDate(
  date: string | null | undefined
): string {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Aden",
  }).format(parsedDate);
}

export default function RecipesTable({
  recipes,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: RecipesTableProps) {
  const columns = [
    {
      key: "product",
      title: "المنتج والمتغير",
      render: (recipe: Recipe) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <BookOpen size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {recipe.variant?.product?.product_name ??
                "منتج غير محدد"}
            </p>

            <p className="mt-0.5 truncate text-xs text-text-muted">
              {recipe.variant?.variant_name ??
                "متغير غير محدد"}
            </p>
          </div>
        </div>
      ),
    },

    {
      key: "recipe_version",
      title: "الإصدار",
      align: "center" as const,
      render: (recipe: Recipe) => (
        <span className="inline-flex min-w-9 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-semibold text-text-secondary">
          V{recipe.recipe_version}
        </span>
      ),
    },

    {
      key: "output_quantity",
      title: "كمية الإنتاج",
      render: (recipe: Recipe) => (
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <Layers3
            size={15}
            className="shrink-0 text-text-muted"
          />

          <span className="font-medium text-foreground">
            {recipe.output_quantity}
          </span>

          <span>
            {recipe.output_unit?.abbreviation ??
              recipe.output_unit?.uom_name ??
              ""}
          </span>
        </div>
      ),
    },

    {
      key: "ingredients",
      title: "المكونات",
      align: "center" as const,
      render: (recipe: Recipe) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {recipe.ingredients?.length ?? "—"}
        </span>
      ),
    },

    {
      key: "effective_from",
      title: "تاريخ البداية",
      render: (recipe: Recipe) => (
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <CalendarDays
            size={15}
            className="shrink-0 text-text-muted"
          />

          <span>
            {formatDate(recipe.effective_from)}
          </span>
        </div>
      ),
    },

    {
      key: "effective_to",
      title: "تاريخ النهاية",
      render: (recipe: Recipe) => (
        <span className="text-sm text-text-secondary">
          {recipe.effective_to
            ? formatDate(recipe.effective_to)
            : "مفتوح"}
        </span>
      ),
    },

    {
      key: "is_active",
      title: "الحالة",
      render: (recipe: Recipe) => (
        <StatusBadge
          label={recipe.is_active ? "نشطة" : "غير نشطة"}
          variant={recipe.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      {/* Recipes Table / Mobile Cards */}
      <DataTable
        columns={columns}
        data={recipes}
        getRowKey={(recipe) => recipe.recipe_id}
        loading={loading}
        emptyTitle="لا توجد وصفات"
        emptyDescription="لم يتم العثور على وصفات مطابقة للبحث أو الفلاتر المحددة."
        actions={(recipe) => (
          <TableActions
            actions={[
              {
                label: "عرض الوصفة",
                icon: <Eye size={16} />,
                onClick: () => onView(recipe),
                disabled: submitting,
              },
              {
                label: "تعديل الوصفة",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(recipe),
                disabled: submitting,
              },
              {
                label: recipe.is_active
                  ? "تعطيل الوصفة"
                  : "تفعيل الوصفة",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(recipe),
                disabled: submitting,
              },
              {
                label: "حذف الوصفة",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(recipe),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {/* Pagination */}
      {!loading && recipes.length > 0 && (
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
