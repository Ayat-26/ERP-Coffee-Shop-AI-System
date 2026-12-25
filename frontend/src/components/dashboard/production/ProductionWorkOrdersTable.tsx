
"use client";

import {
  Eye,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type {
  ProductionWorkOrder,
} from "@/types/production";

interface Props {
  workOrders: ProductionWorkOrder[];
  loading: boolean;
  approvingWorkOrderId: number | null;
  onView: (order: ProductionWorkOrder) => void;
  onApprove: (order: ProductionWorkOrder) => void;
}

function formatQuantity(value: number | string | null) {
  if (value === null) return "—";

  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("en-US")
    : "—";
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ar", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getStatusInfo(status: string) {
  const statuses: Record<
    string,
    {
      label: string;
      variant: "success" | "warning" | "danger" | "info";
    }
  > = {
    DRAFT: {
      label: "مسودة",
      variant: "warning",
    },
    PENDING: {
      label: "قيد الانتظار",
      variant: "warning",
    },
    APPROVED: {
      label: "معتمد",
      variant: "success",
    },
    IN_PROGRESS: {
      label: "قيد التنفيذ",
      variant: "info",
    },
    COMPLETED: {
      label: "مكتمل",
      variant: "success",
    },
    CANCELLED: {
      label: "ملغي",
      variant: "danger",
    },
  };

  return statuses[status] ?? {
    label: status,
    variant: "info" as const,
  };
}

function getBranchName(order: ProductionWorkOrder) {
  return order.branch?.branch_name
    ? String(order.branch.branch_name)
    : `فرع رقم ${order.branch_id}`;
}

function getRecipeName(order: ProductionWorkOrder) {
  const productName = order.recipe?.variant?.product?.product_name;

  return productName
    ? String(productName)
    : `وصفة رقم ${order.recipe_id}`;
}

export default function ProductionWorkOrdersTable({
  workOrders,
  loading,
  approvingWorkOrderId,
  onView,
  onApprove,
}: Props) {
  const columns = [
    {
      key: "work_order_no",
      title: "رقم أمر الإنتاج",
      render: (order: ProductionWorkOrder) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <ClipboardList size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-primary">
              {order.work_order_no}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              رقم الوصفة: {order.recipe_id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (order: ProductionWorkOrder) => (
        <span className="text-sm text-text-secondary">
          {getBranchName(order)}
        </span>
      ),
    },
    {
      key: "product",
      title: "المنتج / الوصفة",
      render: (order: ProductionWorkOrder) => (
        <span className="font-medium text-foreground">
          {getRecipeName(order)}
        </span>
      ),
    },
    {
      key: "planned_quantity",
      title: "الكمية المخططة",
      align: "center" as const,
      render: (order: ProductionWorkOrder) => (
        <span className="inline-flex min-w-12 items-center justify-center rounded-md bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-secondary">
          {formatQuantity(order.planned_quantity)}
        </span>
      ),
    },
    {
      key: "actual_quantity",
      title: "الكمية الفعلية",
      align: "center" as const,
      render: (order: ProductionWorkOrder) => (
        <span className="text-sm text-text-secondary">
          {formatQuantity(order.actual_quantity)}
        </span>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      render: (order: ProductionWorkOrder) => {
        const status = getStatusInfo(order.status);

        return (
          <StatusBadge
            label={status.label}
            variant={status.variant}
          />
        );
      },
    },
    {
      key: "planned_start",
      title: "تاريخ البدء المخطط",
      render: (order: ProductionWorkOrder) => (
        <span className="whitespace-nowrap text-sm text-text-secondary">
          {formatDate(order.planned_start)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={workOrders}
      getRowKey={(order) => order.work_order_id}
      loading={loading}
      emptyTitle="لا توجد أوامر إنتاج"
      emptyDescription="لم يتم العثور على أوامر إنتاج مطابقة للبحث."
      actions={(order) => (
        <TableActions
          actions={[
            {
              label: "عرض تفاصيل أمر الإنتاج",
              icon: <Eye size={16} />,
              onClick: () => onView(order),
              disabled: approvingWorkOrderId !== null,
            },
            ...(order.status === "DRAFT"
              ? [
                  {
                    label: "اعتماد أمر الإنتاج",
                    icon: <ShieldCheck size={16} />,
                    onClick: () => onApprove(order),
                    disabled: approvingWorkOrderId !== null,
                  },
                ]
              : []),
          ]}
        />
      )}
    />
  );
}
