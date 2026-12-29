"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Eye } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import DataTable from "@/components/dashboard/shared/DataTable";
import Pagination from "@/components/dashboard/shared/Pagination";
import SearchInput from "@/components/dashboard/shared/SearchInput";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import OrderDialog from "@/components/dashboard/orders/OrderDialog";
import OrdersStats from "@/components/dashboard/orders/OrdersStats";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

import { useOrders } from "@/hooks/useOrders";
import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type { Order, OrderStatus } from "@/types/order";

const statusOptions = [
  { label: "جميع الحالات", value: "all" },
  { label: "مسودة", value: "DRAFT" },
  { label: "مؤكد", value: "CONFIRMED" },
  { label: "قيد التحضير", value: "PREPARING" },
  { label: "جاهز", value: "READY" },
  { label: "مكتمل", value: "COMPLETED" },
  { label: "ملغي", value: "CANCELLED" },
];

function getStatusLabel(status: OrderStatus) {
  const labels: Record<OrderStatus, string> = {
    DRAFT: "مسودة",
    CONFIRMED: "مؤكد",
    PREPARING: "قيد التحضير",
    READY: "جاهز",
    COMPLETED: "مكتمل",
    CANCELLED: "ملغي",
  };

  return labels[status];
}

function getStatusVariant(
  status: OrderStatus
): "success" | "danger" | "warning" | "info" | "neutral" {
  const variants: Record<
    OrderStatus,
    "success" | "danger" | "warning" | "info" | "neutral"
  > = {
    DRAFT: "neutral",
    CONFIRMED: "info",
    PREPARING: "warning",
    READY: "info",
    COMPLETED: "success",
    CANCELLED: "danger",
  };

  return variants[status];
}

function getOrderTypeLabel(type: Order["order_type"]) {
  const labels = {
    DINE_IN: "محلي",
    TAKEAWAY: "سفري",
    DELIVERY: "توصيل",
  };

  return labels[type];
}

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

return new Intl.DateTimeFormat("en-GB-u-nu-latn", {
  dateStyle: "short",
  timeStyle: "short",
}).format(date);
}

function formatAmount(
  amount: number | string,
  currency: string
) {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

return `${new Intl.NumberFormat("en-US-u-nu-latn", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(value)} ${currency}`;
}

export default function OrdersPage() {
  const {
    orders,
    pagination,
    filters,
    loading,
    error,
    updateFilters,
    refresh,
    fetchOrderDetails,
    selectedOrder,
    detailsLoading,
    detailsError,
    clearSelectedOrder,
  } = useOrders();

  const stats = {
    total: orders.length,
    completed: orders.filter(
      (order) => order.status === "COMPLETED"
    ).length,
    pending: orders.filter((order) =>
      ["DRAFT", "CONFIRMED", "PREPARING", "READY"].includes(
        order.status
      )
    ).length,
    cancelled: orders.filter(
      (order) => order.status === "CANCELLED"
    ).length,
  };

  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [branchesError, setBranchesError] = useState<string | null>(
    null
  );

  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchBranches() {
      try {
        setBranchesLoading(true);
        setBranchesError(null);

        const response =
          await branchService.getAvailableForTransactions();

        if (active) {
          setBranches(response.data.items);
        }
      } catch (err) {
        if (active) {
          setBranchesError(
            err instanceof Error
              ? err.message
              : "تعذر تحميل الفروع."
          );
        }
      } finally {
        if (active) {
          setBranchesLoading(false);
        }
      }
    }

    void fetchBranches();

    return () => {
      active = false;
    };
  }, []);

async function handleViewOrder(order: Order) {
  setDetailsOpen(true);

  try {
    await fetchOrderDetails(order.order_id);
  } catch {
    // تتم إدارة رسالة الخطأ من خلال useOrders
  }
}

function handleCloseDetails() {
  setDetailsOpen(false);
  clearSelectedOrder();
}
  function handleResetFilters() {
    updateFilters({
      search: "",
      branch_id: "all",
      status: "all",
      page: 1,
    });
  }

  const columns = [
    {
      key: "order_no",
      title: "رقم الطلب",
      render: (order: Order) => (
        <div className="min-w-0">
          <p className="font-semibold text-foreground">
            {order.order_no}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            #{order.order_id}
          </p>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (order: Order) => (
        <span className="text-sm text-text-secondary">
          {order.branch?.branch_name ?? "—"}
        </span>
      ),
    },
    {
      key: "customer",
      title: "العميل",
      render: (order: Order) => (
        <span className="text-sm text-text-secondary">
          {order.customer?.full_name ?? "عميل نقدي"}
        </span>
      ),
    },
    {
      key: "order_type",
      title: "نوع الطلب",
      render: (order: Order) => (
        <span className="text-sm text-text-secondary">
          {getOrderTypeLabel(order.order_type)}
        </span>
      ),
    },
    {
      key: "total_tx",
      title: "الإجمالي",
      align: "center" as const,
      render: (order: Order) => (
        <span className="whitespace-nowrap font-semibold text-foreground">
          {formatAmount(order.total_tx, order.currency_code)}
        </span>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      render: (order: Order) => (
        <StatusBadge
          label={getStatusLabel(order.status)}
          variant={getStatusVariant(order.status)}
        />
      ),
    },
    {
      key: "ordered_at",
      title: "تاريخ الطلب",
      render: (order: Order) => (
        <span className="whitespace-nowrap text-sm text-text-secondary">
          {formatDate(order.ordered_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-6">

      {/* Page Header */}
      <PageHeader title="إدارة الطلبات" />

      {/* Orders Statistics */}
<OrdersStats stats={stats} />
<OrderDialog
  open={detailsOpen}
  order={selectedOrder}
  loading={detailsLoading}
  error={detailsError}
  onClose={handleCloseDetails}
/>

 

      {/* API Error */}
      {error && (
        <div
          role="alert"
          className="
            flex flex-wrap items-center justify-between gap-3
            rounded-lg border border-danger/20
            bg-danger-light px-4 py-3
            text-sm text-danger
          "
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => void refresh()}
            className="font-semibold underline underline-offset-4"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && orders.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل الطلبات..."
          fullPage
        />
      ) : (
        <>
          {/* Filters */}
          <TableFilters title="قائمة الطلبات">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <SearchInput
                value={filters.search ?? ""}
                onChange={(value) =>
                  updateFilters({
                    search: value,
                    page: 1,
                  })
                }
                placeholder="ابحث برقم الطلب أو الملاحظات..."
                label="البحث عن طلب"
              />
            </div>

            {/* Branch Filter */}
            <div className="w-full sm:w-48">
              <Select
                selectSize="md"
                value={
                  filters.branch_id === "all"
                    ? "all"
                    : String(filters.branch_id ?? "all")
                }
                onChange={(event) =>
                  updateFilters({
                    branch_id:
                      event.target.value === "all"
                        ? "all"
                        : Number(event.target.value),
                    page: 1,
                  })
                }
                placeholder=""
                disabled={branchesLoading}
                options={[
                  {
                    label: branchesLoading
                      ? "جارٍ تحميل الفروع..."
                      : "جميع الفروع",
                    value: "all",
                  },
                  ...branches.map((branch) => ({
                    label: branch.branch_name,
                    value: String(branch.branch_id),
                  })),
                ]}
              />
            </div>

            {/* Status Filter */}
            <div className="w-full sm:w-44">
              <Select
                selectSize="md"
                value={filters.status ?? "all"}
                onChange={(event) =>
                  updateFilters({
                    status: event.target.value as
                      | "all"
                      | OrderStatus,
                    page: 1,
                  })
                }
                placeholder=""
                options={statusOptions}
              />
            </div>

            {/* Reset Filters */}
            <Button
              type="button"
              variant="filter"
              onClick={handleResetFilters}
              className="h-10 px-4"
            >
              <RotateCcw size={16} />
              إعادة تعيين الفلاتر
            </Button>
          </TableFilters>

          {/* Branch Error */}
          {branchesError && (
            <div
              role="alert"
              className="
                flex items-center justify-between gap-3
                rounded-lg border border-danger/20
                bg-danger-light px-4 py-3
                text-sm text-danger
              "
            >
              <span>{branchesError}</span>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="font-semibold underline underline-offset-4"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {/* Orders Table */}
          <div className="min-w-0 space-y-4">
            <DataTable
              columns={columns}
              data={orders}
              getRowKey={(order) => order.order_id}
              loading={loading}
              emptyTitle="لا توجد طلبات"
              emptyDescription="لم يتم العثور على طلبات مطابقة للبحث أو الفلاتر المحددة."
              actions={(order) => (
              <Button
  type="button"
  variant="filter"
  onClick={() => void handleViewOrder(order)}
  disabled={detailsLoading}
  className="h-9 px-3 !bg-transparent hover:!bg-transparent"
>
  <Eye size={16} />
</Button>
              )}
            />

            {/* Pagination */}
            {!loading && orders.length > 0 && (
              <div className="overflow-hidden rounded-lg border border-border bg-surface">
                <Pagination
                  currentPage={pagination.current_page}
                  totalPages={pagination.last_page}
                  totalItems={pagination.total}
                  perPage={pagination.per_page}
                  onPageChange={(page) =>
                    updateFilters({ page })
                  }
                />
              </div>
            )}
          </div>
        </>
      )}

    </div>
  );
}
