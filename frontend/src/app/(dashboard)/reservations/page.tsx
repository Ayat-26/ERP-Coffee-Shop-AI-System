
"use client";

import { useEffect, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";
import SearchInput from "@/components/dashboard/shared/SearchInput";

import ReservationsStats from "@/components/dashboard/reservations/ReservationsStats";
import ReservationsTable from "@/components/dashboard/reservations/ReservationsTable";
import ReservationDialog from "@/components/dashboard/reservations/ReservationDialog";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";

import useReservations from "@/hooks/useReservations";
import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type {
  Reservation,
  ReservationPayload,
  ReservationStatus,
} from "@/types/reservation";

export default function ReservationsPage() {
  const {
    reservations,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh,
    createReservation,
    updateReservation,
    deleteReservation,
  } = useReservations();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [branchesError, setBranchesError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedReservation, setSelectedReservation] =
    useState<Reservation | null>(null);

  const [reservationToDelete, setReservationToDelete] =
    useState<Reservation | null>(null);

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
    setSelectedReservation(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  function handleEdit(reservation: Reservation) {
    setActionError("");
    setSelectedReservation(reservation);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  function handleView(reservation: Reservation) {
    setActionError("");
    setSelectedReservation(reservation);
    setDialogMode("view");
    setDialogOpen(true);
  }

  async function handleSubmit(payload: ReservationPayload) {
    setActionError("");

    try {
      if (selectedReservation) {
        await updateReservation(
          selectedReservation.reservation_id,
          payload
        );
      } else {
        await createReservation(payload);
      }

      setDialogOpen(false);
      setSelectedReservation(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات الحجز."
      );

      throw err;
    }
  }

  async function handleDelete() {
    if (!reservationToDelete) return;

    setActionError("");

    try {
      await deleteReservation(
        reservationToDelete.reservation_id
      );

      setReservationToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف الحجز."
      );
    }
  }

  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedReservation(null);
    setDialogMode("create");
    setActionError("");
  }

  function handleResetFilters() {
    updateFilters({
      search: "",
      branch_id: "",
      status: "",
      date_from: "",
      date_to: "",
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
    { label: "قيد الانتظار", value: "PENDING" },
    { label: "مؤكد", value: "CONFIRMED" },
    { label: "تم التسكين", value: "SEATED" },
    { label: "مكتمل", value: "COMPLETED" },
    { label: "ملغي", value: "CANCELLED" },
    { label: "لم يحضر", value: "NO_SHOW" },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="حجوزات المقهى"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة حجز
          </Button>
        }
      />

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

      {loading && reservations.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل الحجوزات..."
          fullPage
        />
      ) : (
        <>
          <ReservationsStats stats={stats} />

          <TableFilters title="قائمة الحجوزات">
            <div className="w-full lg:max-w-sm">
              <SearchInput
                value={filters.search}
                onChange={(value) =>
                  updateFilters({
                    search: value,
                    page: 1,
                  })
                }
                placeholder="ابحث باسم العميل أو رقم الحجز..."
                label="البحث عن حجز"
              />
            </div>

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

            <div className="w-full sm:w-44">
              <Select
                selectSize="md"
                value={filters.status || "all"}
                onChange={(event) =>
                  updateFilters({
                    status:
                      event.target.value === "all"
                        ? ""
                        : (event.target.value as ReservationStatus),
                    page: 1,
                  })
                }
                options={statusOptions}
                placeholder=""
              />
            </div>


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

          <ReservationsTable
            reservations={reservations}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setReservationToDelete}
            onPageChange={(page) =>
              updateFilters({ page })
            }
            submitting={submitting}
            loading={loading}
          />
        </>
      )}

      <ReservationDialog
        open={dialogOpen}
        reservation={selectedReservation}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(reservationToDelete)}
        onClose={() => setReservationToDelete(null)}
        onConfirm={handleDelete}
        title="حذف الحجز"
        message={
          reservationToDelete
            ? `هل أنت متأكد من حذف الحجز رقم "${reservationToDelete.reservation_id}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف الحجز"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
