
"use client";

import { useRouter } from "next/navigation";
import {
  Eye,
  Pencil,
  Trash2,
  Power,
  Package,
  Layers3,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";


import type {
  Product,
  ProductPagination,
  ProductKind,
} from "@/types/product";

interface ProductsTableProps {
  products: Product[];
  pagination: ProductPagination;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleStatus: (product: Product) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

const productKindLabels: Record<ProductKind, string> = {
  SELLABLE: "قابل للبيع",
  SEMI_FINISHED: "نصف مصنع",
  RAW_MATERIAL: "مادة خام",
  SERVICE: "خدمة",
};

export default function ProductsTable({
  products,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: ProductsTableProps) {
  const router = useRouter();

  const columns = [
    {
      key: "product_name",
      title: "المنتج",
      render: (product: Product) => (
        <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-light text-primary">
  {product.image_url ? (
    <img
      src={product.image_url}
      alt={product.product_name}
      className="h-full w-full object-cover"
    />
  ) : (
    <Package size={18} />
  )}
</div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {product.product_name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              {product.product_code}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      title: "التصنيف",
      render: (product: Product) => (
        <span className="text-sm text-text-secondary">
          {product.category?.category_name ?? "بدون تصنيف"}
        </span>
      ),
    },
    {
      key: "product_kind",
      title: "نوع المنتج",
      render: (product: Product) => (
        <span className="inline-flex rounded-md bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-secondary">
          {productKindLabels[product.product_kind]}
        </span>
      ),
    },
    {
      key: "variants_count",
      title: "المتغيرات",
      align: "center" as const,
      render: (product: Product) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {product.variants_count ?? 0}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (product: Product) => (
        <StatusBadge
          label={product.is_active ? "نشط" : "غير نشط"}
          variant={product.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <DataTable
        columns={columns}
        data={products}
        getRowKey={(product) => product.product_id}
        loading={loading}
        emptyTitle="لا توجد منتجات"
        emptyDescription="لم يتم العثور على منتجات مطابقة للبحث أو الفلاتر المحددة."
        actions={(product) => (
          <TableActions
            actions={[
              {
                label: "عرض المنتج",
                icon: <Eye size={16} />,
                onClick: () => onView(product),
                disabled: submitting,
              },
              {
                label: "إدارة المتغيرات",
                icon: <Layers3 size={16} />,
                onClick: () =>
                router.push(`/products/${product.product_id}/variants`),
                disabled: submitting,
              },
              {
                label: "تعديل المنتج",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(product),
                disabled: submitting,
              },
              {
                label: product.is_active
                  ? "تعطيل المنتج"
                  : "تفعيل المنتج",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(product),
                disabled: submitting,
              },
              {
                label: "حذف المنتج",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(product),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && products.length > 0 && (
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
