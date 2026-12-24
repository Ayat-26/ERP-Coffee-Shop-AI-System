
"use client";

import {
  Eye,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  Ingredient,
  IngredientPagination,
} from "@/types/ingredient";

interface IngredientsTableProps {
  ingredients: Ingredient[];
  pagination: IngredientPagination;

  onView: (ingredient: Ingredient) => void;
  onEdit: (ingredient: Ingredient) => void;
  onDelete: (ingredient: Ingredient) => void;
  onToggleStatus: (ingredient: Ingredient) => void;

  onPageChange: (page: number) => void;

  loading?: boolean;
  submitting?: boolean;
}

export default function IngredientsTable({
  ingredients,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  loading = false,
  submitting = false,
}: IngredientsTableProps) {
  const columns = [
    {
      key: "ingredient_code",
      title: "رمز المكون",
      render: (ingredient: Ingredient) => (
        <span className="font-medium text-gray-700">
          {ingredient.ingredient_code}
        </span>
      ),
    },
    {
      key: "ingredient_name",
      title: "اسم المكون",
      render: (ingredient: Ingredient) => (
        <span className="font-semibold text-gray-900">
          {ingredient.ingredient_name}
        </span>
      ),
    },
    {
      key: "stock_unit",
      title: "وحدة القياس",
      render: (ingredient: Ingredient) => (
        <div className="flex flex-col gap-1">
          <span className="text-sm text-gray-700">
            {ingredient.stockUnit?.uom_name ?? "غير محددة"}
          </span>

          {ingredient.stockUnit?.abbreviation && (
            <span className="text-xs text-gray-400">
              {ingredient.stockUnit.abbreviation}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "minimum_quantity",
      title: "الحد الأدنى للمخزون",
      align: "center" as const,
      render: (ingredient: Ingredient) => (
        <span className="font-medium text-gray-700">
          {Number(ingredient.minimum_quantity).toLocaleString("en-US")}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      align: "center" as const,
      render: (ingredient: Ingredient) => (
        <StatusBadge
          label={ingredient.is_active ? "نشط" : "غير نشط"}
          variant={ingredient.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={ingredients}
        getRowKey={(ingredient: Ingredient) => ingredient.ingredient_id}
        loading={loading}
        emptyTitle="لا توجد مكونات"
        emptyDescription="لم تتم إضافة أي مكونات حتى الآن."
        actions={(ingredient: Ingredient) => (
          <TableActions
            actions={[
              {
                label: "عرض",
                icon: <Eye size={16} />,
                onClick: () => onView(ingredient),
              },
              {
                label: "تعديل",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(ingredient),
                disabled: submitting,
              },
              {
                label: ingredient.is_active ? "إيقاف" : "تفعيل",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(ingredient),
                disabled: submitting,
              },
              {
                label: "حذف",
                icon: <Trash2 size={16} />,
                onClick: () => onDelete(ingredient),
                disabled: submitting,
                variant: "danger",
              },
            ]}
          />
        )}
      />

      {!loading && ingredients.length > 0 && (
        <div className="mt-4">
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
