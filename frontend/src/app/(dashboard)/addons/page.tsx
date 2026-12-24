
"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import AddonsStats from "@/components/dashboard/addons/AddonsStats";
import AddonsTable from "@/components/dashboard/addons/AddonsTable";
import AddonDialog from "@/components/dashboard/addons/AddonDialog";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { useAddons } from "@/hooks/useAddons";

import type {
  Addon,
  AddonPayload,
} from "@/types/addon";

export default function AddonsPage() {
  const {
    addons,
    pagination,
    stats,
    filters,
    loading,
    error,
    submitting,
    updateFilters,
    refresh,
    createAddon,
    updateAddon,
    deleteAddon,
  } = useAddons();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [dialogMode, setDialogMode] = useState<
    "create" | "edit" | "view"
  >("create");

  const [selectedAddon, setSelectedAddon] =
    useState<Addon | null>(null);

  const [addonToDelete, setAddonToDelete] =
    useState<Addon | null>(null);

  const [actionError, setActionError] = useState("");

  // Open create dialog
  function handleCreate() {
    setActionError("");
    setSelectedAddon(null);
    setDialogMode("create");
    setDialogOpen(true);
  }

  // Open edit dialog
  function handleEdit(addon: Addon) {
    setActionError("");
    setSelectedAddon(addon);
    setDialogMode("edit");
    setDialogOpen(true);
  }

  // Open view dialog
  function handleView(addon: Addon) {
    setActionError("");
    setSelectedAddon(addon);
    setDialogMode("view");
    setDialogOpen(true);
  }

  // Create / Update addon
  async function handleSubmit(payload: AddonPayload) {
    setActionError("");

    try {
      if (selectedAddon) {
        await updateAddon(selectedAddon.addon_id, payload);
      } else {
        await createAddon(payload);
      }

      setDialogOpen(false);
      setSelectedAddon(null);
      setDialogMode("create");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات الإضافة."
      );

      throw err;
    }
  }

  // Delete addon
  async function handleDelete() {
    if (!addonToDelete) return;

    setActionError("");

    try {
      await deleteAddon(addonToDelete.addon_id);
      setAddonToDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر حذف الإضافة."
      );
    }
  }

  // Toggle addon status
  async function handleToggleStatus(addon: Addon) {
    setActionError("");

    try {
      await updateAddon(addon.addon_id, {
        addon_name: addon.addon_name,
        price: Number(addon.price),
        is_active: !addon.is_active,
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تغيير حالة الإضافة."
      );
    }
  }

  // Close dialog
  function handleCloseDialog() {
    setDialogOpen(false);
    setSelectedAddon(null);
    setDialogMode("create");
    setActionError("");
  }

  // Reset filters
  function handleResetFilters() {
    updateFilters({
      search: "",
      status: "all",
      page: 1,
    });
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* Page Header */}
      <PageHeader
        title="إضافات المنتجات"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={handleCreate}
            className="h-10 px-4"
          >
            <Plus size={18} />
            إضافة جديدة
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
            onClick={() => void refresh()}
            className="font-semibold underline underline-offset-4"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && addons.length === 0 ? (
        <LoadingState
          message="جارٍ تحميل الإضافات..."
          fullPage
        />
      ) : (
        <>
          {/* Statistics */}
          <AddonsStats stats={stats} />

          {/* Filters */}
          <TableFilters title="قائمة الإضافات">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <Input
                id="addon-search"
                name="search"
                type="search"
                label="البحث عن إضافة"
                hideLabel
                value={filters.search ?? ""}
                onChange={(event) =>
                  updateFilters({
                    search: event.target.value,
                    page: 1,
                  })
                }
                placeholder="ابحث باسم الإضافة..."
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
                      | "active"
                      | "inactive",
                    page: 1,
                  })
                }
                placeholder=""
                options={[
                  { label: "جميع الحالات", value: "all" },
                  { label: "نشط", value: "active" },
                  { label: "غير نشط", value: "inactive" },
                ]}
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

          {/* Addons Table */}
          <AddonsTable
            addons={addons}
            pagination={pagination}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={setAddonToDelete}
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
      <AddonDialog
        open={dialogOpen}
        addon={selectedAddon}
        mode={dialogMode}
        submitting={submitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(addonToDelete)}
        onClose={() => setAddonToDelete(null)}
        onConfirm={handleDelete}
        title="حذف الإضافة"
        message={
          addonToDelete
            ? `هل أنت متأكد من حذف الإضافة "${addonToDelete.addon_name}"؟ لا يمكن التراجع عن هذه العملية.`
            : ""
        }
        confirmLabel="حذف الإضافة"
        cancelLabel="إلغاء"
        loading={submitting}
        variant="danger"
      />
    </div>
  );
}
