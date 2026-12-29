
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

import PaymentDialog from "@/components/dashboard/payments/PaymentDialog";
import PaymentsStats from "@/components/dashboard/payments/PaymentsStats";

import Button from "@/components/ui/Button";

import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";

import { usePayments } from "@/hooks/usePayments";
import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type {
  Payment,
  PaymentMethod,
  PaymentStatus,
} from "@/types/payment";

const paymentMethodOptions = [
  { label: "جميع طرق الدفع", value: "all" },
  { label: "نقدي", value: "CASH" },
];

const statusOptions = [
  { label: "جميع الحالات", value: "all" },
  { label: "مكتملة", value: "COMPLETED" },
];

function getPaymentMethodLabel(method: string) {
  const labels: Record<string, string> = {
    CASH: "نقدي",
    CARD: "بطاقة",
    BANK_TRANSFER: "تحويل بنكي",
    WALLET: "محفظة إلكترونية",
    OTHER: "أخرى",
  };

  return labels[method] ?? method;
}

function getPaymentStatusLabel(status: string) {
  const labels: Record<string, string> = {
    PENDING: "قيد الانتظار",
    COMPLETED: "مكتملة",
    FAILED: "فاشلة",
    CANCELLED: "ملغاة",
    REFUNDED: "مستردة",
    PARTIALLY_REFUNDED: "مستردة جزئيًا",
  };

  return labels[status] ?? status;
}

function getPaymentStatusVariant(
  status: string
): "success" | "danger" | "warning" | "info" | "neutral" {
  const variants: Record<
    string,
    "success" | "danger" | "warning" | "info" | "neutral"
  > = {
    PENDING: "warning",
    COMPLETED: "success",
    FAILED: "danger",
    CANCELLED: "neutral",
    REFUNDED: "info",
    PARTIALLY_REFUNDED: "warning",
  };

  return variants[status] ?? "neutral";
}

function formatDate(value: string | null) {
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

  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${currency}`;
}

export default function PaymentsPage() {
  const {
    payments,
    pagination,
    filters,
    loading,
    error,
    updateFilters,
    refresh,
    fetchPaymentDetails,
    selectedPayment,
    detailsLoading,
    detailsError,
    clearSelectedPayment,
  } = usePayments();

  const stats = {
    total: payments.length,

    completed: payments.filter(
      (payment) => payment.status === "COMPLETED"
    ).length,

    totalAmount: payments.reduce(
      (sum, payment) => sum + Number(payment.amount_tx || 0),
      0
    ),

    cash: payments.filter(
      (payment) => payment.payment_method === "CASH"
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

  async function handleViewPayment(payment: Payment) {
    setDetailsOpen(true);

    try {
      await fetchPaymentDetails(payment.payment_id);
    } catch {
      // تتم إدارة رسالة الخطأ من خلال usePayments
    }
  }

  function handleCloseDetails() {
    setDetailsOpen(false);
    clearSelectedPayment();
  }

  function handleResetFilters() {
    updateFilters({
      search: "",
      branch_id: "all",
      payment_method: "all",
      status: "all",
      date_from: "",
      date_to: "",
      page: 1,
    });
  }

  const columns = [
    {
      key: "payment_id",
      title: "رقم الدفعة",
      render: (payment: Payment) => (
        <div className="min-w-0">
          <p className="font-semibold text-foreground">
            #{payment.payment_id}
          </p>

          <p className="mt-1 text-xs text-text-muted">
            {payment.transaction_reference
              ? payment.transaction_reference.length > 24
                ? `${payment.transaction_reference.slice(0, 24)}...`
                : payment.transaction_reference
              : "—"}
          </p>
        </div>
      ),
    },

    {
      key: "order",
      title: "رقم الطلب",
      render: (payment: Payment) => (
        <span className="text-sm font-medium text-text-secondary">
          {payment.order?.order_no ?? `#${payment.order_id}`}
        </span>
      ),
    },

    {
      key: "branch",
      title: "الفرع",
      render: (payment: Payment) => (
        <span className="text-sm text-text-secondary">
          {payment.order?.branch?.branch_name ?? "—"}
        </span>
      ),
    },

    {
      key: "payment_method",
      title: "طريقة الدفع",
      render: (payment: Payment) => (
        <span className="text-sm text-text-secondary">
          {getPaymentMethodLabel(payment.payment_method)}
        </span>
      ),
    },

    {
      key: "amount_tx",
      title: "المبلغ",
      align: "center" as const,
      render: (payment: Payment) => (
        <span className="whitespace-nowrap font-semibold text-foreground">
          {formatAmount(payment.amount_tx, payment.currency_code)}
        </span>
      ),
    },

    {
      key: "status",
      title: "الحالة",
      render: (payment: Payment) => (
        <StatusBadge
          label={getPaymentStatusLabel(payment.status)}
          variant={getPaymentStatusVariant(payment.status)}
        />
      ),
    },

    {
      key: "paid_at",
      title: "تاريخ الدفع",
      render: (payment: Payment) => (
        <span className="whitespace-nowrap text-sm text-text-secondary">
          {formatDate(payment.paid_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader title="إدارة المدفوعات" />

      {/* Payments Statistics */}
      <PaymentsStats stats={stats} />

      {/* Payment Details */}
      <PaymentDialog
        open={detailsOpen}
        payment={selectedPayment}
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
      {loading && payments.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل المدفوعات..."
          fullPage
        />
      ) : (
        <>
          {/* Filters */}
          <TableFilters title="قائمة المدفوعات">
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
                placeholder="ابحث برقم الدفعة أو الطلب أو مرجع العملية..."
                label="البحث عن دفعة"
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

            {/* Payment Method Filter */}
            <div className="w-full sm:w-40">
              <Select
                selectSize="md"
                value={filters.payment_method ?? "all"}
                onChange={(event) =>
                  updateFilters({
                    payment_method: event.target.value as
                      | "all"
                      | PaymentMethod,
                    page: 1,
                  })
                }
                placeholder=""
                options={paymentMethodOptions}
              />
            </div>

            {/* Status Filter */}
            <div className="w-full sm:w-40">
              <Select
                selectSize="md"
                value={filters.status ?? "all"}
                onChange={(event) =>
                  updateFilters({
                    status: event.target.value as
                      | "all"
                      | PaymentStatus,
                    page: 1,
                  })
                }
                placeholder=""
                options={statusOptions}
              />
            </div>

            {/* Date From */}
<div className="w-full sm:w-40">
  <Input
    type="date"
    label="من تاريخ"
    hideLabel
    value={filters.date_from ?? ""}
    onChange={(event) =>
      updateFilters({ date_from: event.target.value, page: 1 })
    }
  />
</div>

           {/* Date To */}
<div className="w-full sm:w-40">
  <Input
    type="date"
    label="إلى تاريخ"
    hideLabel
    value={filters.date_to ?? ""}
    onChange={(event) =>
      updateFilters({ date_to: event.target.value, page: 1 })
    }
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

          {/* Payments Table */}
          <div className="min-w-0 space-y-4">
            <DataTable
              columns={columns}
              data={payments}
              getRowKey={(payment) => payment.payment_id}
              loading={loading}
              emptyTitle="لا توجد مدفوعات"
              emptyDescription="لم يتم العثور على مدفوعات مطابقة للبحث أو الفلاتر المحددة."
              actions={(payment) => (
                <Button
                  type="button"
                  variant="filter"
                  onClick={() => void handleViewPayment(payment)}
                  disabled={detailsLoading}
                  className="h-9 px-3 !bg-transparent hover:!bg-transparent"
                >
                  <Eye size={16} />
                </Button>
              )}
            />

            {/* Pagination */}
            {!loading && payments.length > 0 && (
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
