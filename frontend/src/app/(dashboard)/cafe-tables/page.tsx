"use client";

import { useEffect, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";
import SearchInput from "@/components/dashboard/shared/SearchInput";

import CafeTablesStats from "@/components/dashboard/cafe-tables/CafeTablesStats";
import CafeTablesTable from "@/components/dashboard/cafe-tables/CafeTablesTable";
import CafeTableDialog from "@/components/dashboard/cafe-tables/CafeTableDialog";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

import useCafeTables from "@/hooks/useCafeTables";
import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type {
  CafeTable,
  CafeTablePayload,
  CafeTableStatus,
} from "@/types/cafe-table";

export default function CafeTablesPage() {
  const {
    tables,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh,
    createCafeTable,
    updateCafeTable,
    deleteCafeTable,
  } = useCafeTables();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [branchesError, setBranchesError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedTable, setSelectedTable] =
    useState<CafeTable | null>(null);

  const [tableToDelete, setTableToDelete] =
    useState<CafeTable | null>(null);

  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadBranches() {
      try {
        setBranchesLoading(true);
        setBranchesError("");

        const response =
          await branchService.getAvailableForTransactions();

        if (mounted) {
          setBranches(response.data.items);
        }
      } catch (err) {
        if (mounted) {
          setBranchesError(
            err instanceof Error
              ? err.message
              : "تعذر تحميل الفروع."
          );
        }
      } finally {
        if (mounted) {
          setBranchesLoading(false);
        }
      }
    }

    void loadBranches();

    return () => {
      mounted = false;
    };
  }, []);

  function handleCreate() {
    setActionError("");
    setSelectedTable(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  function handleEdit(table: CafeTable) {
    setActionError("");
    setSelectedTable(table);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  function handleView(table: CafeTable) {
    setActionError("");
    setSelectedTable(table);
    setDialogMode("view");
    setDialogOpen(true);
  }

  async function handleSubmit(payload: CafeTablePayload) {
    setActionError("");

    try {
      if (selectedTable) {
        await updateCafeTable(
          selectedTable.table_id,
          payload
        );
      } else {
        await createCafeTable(payload);
      }

      setDialogOpen(false);
      setSelectedTable(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات الطاولة."
      );

      throw err;
    }
  }

  async function handleDelete() {
    if (!tableToDelete) return;

    setActionError("");

    try {
      await deleteCafeTable(tableToDelete.table_id);
      setTableToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف الطاولة."
      );
    }
  }

  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedTable(null);
    setDialogMode("create");
    setActionError("");
  }

  function handleResetFilters() {
    updateFilters({
      search: "",
      branch_id: "",
      status: "",
      page: 1,
    });
  }

  const branchOptions = [
    { label: "جميع الفروع", value: "all" },
    ...branches.map((branch) => ({
      label: branch.branch_name,
      value: String(branch.branch_id),
    })),
  ];

  const statusOptions = [
    { label: "جميع الحالات", value: "all" },
    { label: "متاحة", value: "AVAILABLE" },
    { label: "مشغولة", value: "OCCUPIED" },
    { label: "محجوزة", value: "RESERVED" },
    { label: "خارج الخدمة", value: "OUT_OF_SERVICE" },
  ];

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="طاولات المقهى"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة طاولة
          </Button>
        }
      />

      {/* Action Error */}
      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          <p>{actionError}</p>

          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="إغلاق رسالة الخطأ"
            className="text-lg leading-none"
          >
            ×
          </button>
        </div>
      )}

      {/* Branches Error */}
      {branchesError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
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

      {/* API Error */}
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

      {/* Loading */}
      {loading && tables.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل طاولات المقهى..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <CafeTablesStats stats={stats} />

          {/* Filters */}
          <TableFilters title="قائمة الطاولات">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <SearchInput
                value={filters.search}
                onChange={(value) =>
                  updateFilters({
                    search: value,
                    page: 1,
                  })
                }
                placeholder="ابحث برقم الطاولة..."
                label="البحث عن طاولة"
              />
            </div>

            {/* Branch Filter */}
            <div className="w-full sm:w-44">
              <Select
                selectSize="md"
                value={filters.branch_id || "all"}
                onChange={(event) =>
                  updateFilters({
                    branch_id:
                      event.target.value === "all"
                        ? ""
                        : event.target.value,
                    page: 1,
                  })
                }
                options={branchOptions}
                placeholder=""
                disabled={branchesLoading}
              />
            </div>

            {/* Status Filter */}
            <div className="w-full sm:w-44">
              <Select
                selectSize="md"
                value={filters.status || "all"}
                onChange={(event) =>
                  updateFilters({
                    status:
                      event.target.value === "all"
                        ? ""
                        : (event.target.value as CafeTableStatus),
                    page: 1,
                  })
                }
                options={statusOptions}
                placeholder=""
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

          {/* Tables */}
          <CafeTablesTable
            tables={tables}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setTableToDelete}
            onPageChange={(page) =>
              updateFilters({ page })
            }
            submitting={submitting}
            loading={loading}
          />
        </>
      )}

      {/* Create / Edit / View Dialog */}
      <CafeTableDialog
        open={dialogOpen}
        table={selectedTable}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(tableToDelete)}
        onClose={() => setTableToDelete(null)}
        onConfirm={handleDelete}
        title="حذف الطاولة"
        message={
          tableToDelete
            ? `هل أنت متأكد من حذف الطاولة "${tableToDelete.table_code}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف الطاولة"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}