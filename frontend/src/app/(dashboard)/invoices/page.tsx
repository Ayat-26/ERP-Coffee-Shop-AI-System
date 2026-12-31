
"use client";

import { useState } from "react";
import {
  FilePlus,
  RotateCcw,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import Pagination from "@/components/dashboard/shared/Pagination";

import InvoiceTable from "@/components/dashboard/invoices/InvoiceTable";
import InvoiceDialog from "@/components/dashboard/invoices/InvoiceDialog";
import InvoiceCreateDialog from "@/components/dashboard/invoices/InvoiceCreateDialog";
import InvoicesStats from "@/components/dashboard/invoices/InvoicesStats";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import SearchInput from "@/components/dashboard/shared/SearchInput";

import { useInvoices } from "@/hooks/useInvoices";
import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type { Invoice, InvoiceStatus } from "@/types/invoice";

import { useEffect } from "react";

const statusOptions = [
  { label: "جميع الحالات", value: "all" },
  { label: "مسودة", value: "DRAFT" },
  { label: "صادرة", value: "ISSUED" },
  { label: "مدفوعة", value: "PAID" },
  { label: "مدفوعة جزئياً", value: "PART_PAID" },
  { label: "ملغاة", value: "VOID" },
  { label: "مستردة", value: "REFUNDED" },
];

export default function InvoicesPage() {
  const {
    invoices,
    pagination,
    stats,
    filters,
    loading,
    submitting,
    error,
    selectedInvoice,
    detailsLoading,
    detailsError,
    updateFilters,
    refresh,
    fetchInvoiceDetails,
    createInvoice,
    deleteInvoice,
    clearSelectedInvoice,
  } = useInvoices();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [branchesError, setBranchesError] = useState<string | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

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

  async function handleViewInvoice(invoice: Invoice) {
    setDetailsOpen(true);

    try {
      await fetchInvoiceDetails(invoice.invoice_id);
    } catch {
      // تتم إدارة الخطأ داخل useInvoices
    }
  }

  function handleCloseDetails() {
    setDetailsOpen(false);
    clearSelectedInvoice();
  }

  async function handleCreateInvoice(payload: {
    order_id: number;
  }) {
    await createInvoice(payload);
    setCreateOpen(false);
  }

  async function handleDeleteInvoice(invoice: Invoice) {
    if (invoice.status !== "DRAFT") return;

    const confirmed = window.confirm(
      `هل أنت متأكد من حذف مسودة الفاتورة ${
        invoice.invoice_no ?? `#${invoice.invoice_id}`
      }؟`
    );

    if (!confirmed) return;

    try {
      await deleteInvoice(invoice.invoice_id);
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "تعذر حذف الفاتورة."
      );
    }
  }

  function handleEditInvoice(invoice: Invoice) {
    if (invoice.status !== "DRAFT") return;

    window.alert(
      "تعديل الفاتورة المسودة غير متاح حاليًا حتى تكتمل واجهة تعديل بيانات الفاتورة."
    );
  }

  function handleResetFilters() {
    updateFilters({
      search: "",
      branch_id: "all",
      status: "all",
      date_from: "",
      date_to: "",
      page: 1,
    });
  }

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="إدارة الفواتير"
      
      />

      <InvoicesStats stats={stats} />

      <InvoiceDialog
        open={detailsOpen}
        invoice={selectedInvoice}
        loading={detailsLoading}
        error={detailsError}
        onClose={handleCloseDetails}
      />

      <InvoiceCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        submitting={submitting}
        onSubmit={handleCreateInvoice}
      />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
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

      {loading && invoices.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل الفواتير..."
          fullPage
        />
      ) : (
        <>
          <TableFilters title="قائمة الفواتير">
            <div className="w-full lg:max-w-sm">
              <SearchInput
                value={filters.search ?? ""}
                onChange={(value) =>
                  updateFilters({
                    search: value,
                    page: 1,
                  })
                }
                placeholder="ابحث برقم الفاتورة أو الطلب..."
                label="البحث عن فاتورة"
              />
            </div>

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

            <div className="w-full sm:w-44">
              <Select
                selectSize="md"
                value={filters.status ?? "all"}
                onChange={(event) =>
                  updateFilters({
                    status: event.target.value as
                      | "all"
                      | InvoiceStatus,
                    page: 1,
                  })
                }
                placeholder=""
                options={statusOptions}
              />
            </div>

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

          {branchesError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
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

          <div className="min-w-0 space-y-4">
            <InvoiceTable
              invoices={invoices}
              loading={loading}
              submitting={submitting || detailsLoading}
              onView={(invoice) =>
                void handleViewInvoice(invoice)
              }
              onEdit={handleEditInvoice}
              onDelete={(invoice) =>
                void handleDeleteInvoice(invoice)
              }
            />

            {!loading && invoices.length > 0 && (
              <Pagination
                currentPage={pagination.current_page}
                totalPages={pagination.last_page}
                totalItems={pagination.total}
                perPage={pagination.per_page}
                onPageChange={(page) =>
                  updateFilters({ page })
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
