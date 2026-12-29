"use client";

import { useEffect, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";
import SearchInput from "@/components/dashboard/shared/SearchInput";

import WorkShiftsStats from "@/components/dashboard/work-shifts/WorkShiftsStats";
import WorkShiftsTable from "@/components/dashboard/work-shifts/WorkShiftsTable";
import WorkShiftDialog from "@/components/dashboard/work-shifts/WorkShiftDialog";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

import useWorkShifts from "@/hooks/useWorkShifts";
import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type {
  WorkShift,
  WorkShiftPayload,
} from "@/types/work-shift";

export default function WorkShiftsPage() {
  const {
    data,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    fetchWorkShifts,
    createWorkShift,
    updateWorkShift,
    toggleWorkShiftStatus,
    deleteWorkShift,
  } = useWorkShifts();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesError, setBranchesError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedWorkShift, setSelectedWorkShift] =
    useState<WorkShift | null>(null);

  const [workShiftToDelete, setWorkShiftToDelete] =
    useState<WorkShift | null>(null);

  const [actionError, setActionError] = useState("");

  // Load available branches
  useEffect(() => {
    let mounted = true;

    async function loadBranches() {
      try {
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
      }
    }

    void loadBranches();

    return () => {
      mounted = false;
    };
  }, []);

  // Open create dialog
  function handleCreate() {
    setActionError("");
    setSelectedWorkShift(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // Open edit dialog
  function handleEdit(workShift: WorkShift) {
    setActionError("");
    setSelectedWorkShift(workShift);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  // Open view dialog
  function handleView(workShift: WorkShift) {
    setActionError("");
    setSelectedWorkShift(workShift);
    setDialogMode("view");
    setDialogOpen(true);
  }

  // Create / Update work shift
  async function handleSubmit(payload: WorkShiftPayload) {
    setActionError("");

    if (dialogMode === "edit" && selectedWorkShift) {
      return updateWorkShift(
        selectedWorkShift.work_shift_id,
        payload
      );
    }

    return createWorkShift(payload);
  }

  // Toggle work shift status
  async function handleToggleStatus(workShift: WorkShift) {
    setActionError("");

    await toggleWorkShiftStatus(workShift.work_shift_id);
  }

  // Delete work shift
  async function handleDelete() {
    if (!workShiftToDelete) return;

    setActionError("");

    const success = await deleteWorkShift(
      workShiftToDelete.work_shift_id
    );

    if (success) {
      setWorkShiftToDelete(null);
    }
  }

  // Close dialog
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedWorkShift(null);
    setDialogMode("create");
    setActionError("");
  }

  // Reset filters
  function handleResetFilters() {
    updateFilters({
      search: "",
      branch_id: "",
      status: "",
      page: 1,
    });
  }

  const branchOptions = [
    {
      label: "جميع الفروع",
      value: "",
    },
    ...branches.map((branch) => ({
      label: branch.branch_name,
      value: String(branch.branch_id),
    })),
  ];

  const statusOptions = [
    {
      label: "جميع الحالات",
      value: "",
    },
    {
      label: "نشطة",
      value: "active",
    },
    {
      label: "غير نشطة",
      value: "inactive",
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="إدارة الورديات"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة وردية
          </Button>
        }
      />

      {/* Action Error */}
      {actionError && (
        <div
          role="alert"
          className="
            flex items-start justify-between gap-3
            rounded-lg border border-danger/20
            bg-danger-light px-4 py-3
            text-sm text-danger
          "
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
            onClick={() => void fetchWorkShifts()}
            className="font-semibold underline underline-offset-4"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Branch Error */}
      {branchesError && (
        <div
          role="alert"
          className="
            rounded-lg border border-danger/20
            bg-danger-light px-4 py-3
            text-sm text-danger
          "
        >
          {branchesError}
        </div>
      )}

      {/* Loading */}
      {loading && data.items.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل قوالب الورديات..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <WorkShiftsStats stats={data.stats} />

          {/* Filters */}
          <TableFilters title="قائمة قوالب الورديات">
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
                placeholder="ابحث باسم الوردية..."
                label="البحث عن وردية"
              />
            </div>

            {/* Branch Filter */}
            <div className="w-full sm:w-44">
              <Select
                selectSize="md"
                value={filters.branch_id}
                onChange={(event) =>
                  updateFilters({
                    branch_id: event.target.value,
                    page: 1,
                  })
                }
                placeholder=""
                options={branchOptions}
                disabled={branches.length === 0}
              />
            </div>

            {/* Status Filter */}
            <div className="w-full sm:w-44">
              <Select
                selectSize="md"
                value={filters.status}
                onChange={(event) =>
                  updateFilters({
                    status: event.target.value,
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

          {/* Work Shifts Table */}
          <WorkShiftsTable
            workShifts={data.items}
            pagination={data.pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setWorkShiftToDelete}
            onToggleStatus={handleToggleStatus}
            onPageChange={(page) =>
              updateFilters({ page })
            }
            submitting={submitting}
            loading={loading}
          />
        </>
      )}

      {/* Create / Edit / View Dialog */}
      <WorkShiftDialog
        open={dialogOpen}
        mode={dialogMode}
        workShift={selectedWorkShift}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(workShiftToDelete)}
        onClose={() => setWorkShiftToDelete(null)}
        onConfirm={handleDelete}
        title="حذف قالب الوردية"
        message={
          workShiftToDelete
            ? `هل أنت متأكد من حذف قالب الوردية "${workShiftToDelete.shift_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف الوردية"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
