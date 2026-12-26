
"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import TableFilters from "@/components/dashboard/shared/TableFilters";
import SearchInput from "@/components/dashboard/shared/SearchInput";
import ConfirmDialog from "@/components/dashboard/shared/ConfirmDialog";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

import { usePosTerminals } from "@/hooks/usePosTerminals";

import PosTerminalsStats from "@/components/dashboard/pos-terminals/PosTerminalsStats";
import PosTerminalsTable from "@/components/dashboard/pos-terminals/PosTerminalsTable";
import PosTerminalDialog from "@/components/dashboard/pos-terminals/PosTerminalDialog";

import type { PosTerminal } from "@/types/pos";

import type {
  PosTerminalFormValues,
  PosTerminalPayload,
} from "@/types/pos-terminal";

const INITIAL_VALUES: PosTerminalFormValues = {
  branch_id: "",
  cash_register_id: "",
  terminal_code: "",
  terminal_name: "",
  device_serial: "",
  is_active: true,
};

type DialogMode = "create" | "edit" | "view";
type ConfirmAction = "delete" | "toggle" | null;

export default function PosTerminalsPage() {
  const {
    terminals,
    branches,
    cashRegisters,
    cashRegistersLoading,
    cashRegistersError,
    loadCashRegisters,
    filters,
    stats,
    paginatedTerminals,
    pagination,
    loading,
    submitting,
    error,
    updateFilters,
    refresh,
    createTerminal,
    updateTerminal,
    deleteTerminal,
    toggleTerminalStatus,
    getTerminal,
  } = usePosTerminals();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>("create");

  const [dialogValues, setDialogValues] =
    useState<PosTerminalFormValues>(INITIAL_VALUES);

  const [dialogError, setDialogError] = useState("");
  const [dialogLoading, setDialogLoading] = useState(false);

  const [selectedTerminal, setSelectedTerminal] =
    useState<PosTerminal | null>(null);

  const [confirmAction, setConfirmAction] =
    useState<ConfirmAction>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);

  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // فتح نافذة إضافة جهاز جديد
  function openCreateDialog() {
    const firstBranchId = branches[0]
      ? String(branches[0].branch_id)
      : "";

    setSelectedTerminal(null);
    setDialogMode("create");

    setDialogValues({
      ...INITIAL_VALUES,
      branch_id: firstBranchId,
    });

    setDialogError("");
    setDialogOpen(true);

    if (firstBranchId) {
      void loadCashRegisters(Number(firstBranchId));
    }
  }

  // فتح نافذة تعديل الجهاز
  function openEditDialog(terminal: PosTerminal) {
    setSelectedTerminal(terminal);
    setDialogMode("edit");

    setDialogValues({
      branch_id: String(terminal.branch_id),
      cash_register_id: terminal.cash_register_id
        ? String(terminal.cash_register_id)
        : "",
      terminal_code: terminal.terminal_code,
      terminal_name: terminal.terminal_name,
      device_serial: terminal.device_serial ?? "",
      is_active: terminal.is_active,
    });

    setDialogError("");
    setDialogOpen(true);

    void loadCashRegisters(terminal.branch_id);
  }

  // فتح نافذة عرض تفاصيل الجهاز
  async function openViewDialog(terminal: PosTerminal) {
    setSelectedTerminal(terminal);
    setDialogMode("view");
    setDialogError("");
    setDialogLoading(true);
    setDialogOpen(true);

    try {
      const response = await getTerminal(terminal.terminal_id);
      const item = response.data;

      setDialogValues({
        branch_id: String(item.branch_id),
        cash_register_id: item.cash_register_id
          ? String(item.cash_register_id)
          : "",
        terminal_code: item.terminal_code,
        terminal_name: item.terminal_name,
        device_serial: item.device_serial ?? "",
        is_active: item.is_active,
      });

      setSelectedTerminal(item);

      // تحميل أدراج الفرع الذي يتبع له الجهاز
      await loadCashRegisters(item.branch_id);
    } catch (err) {
      setDialogError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل تفاصيل الجهاز.",
      );
    } finally {
      setDialogLoading(false);
    }
  }

  function closeDialog() {
    if (submitting || dialogLoading) return;

    setDialogOpen(false);
    setDialogError("");
    setDialogValues(INITIAL_VALUES);
    setSelectedTerminal(null);
  }

  // التعامل مع تغيير حقول النموذج
  function handleFormChange(
    field: keyof PosTerminalFormValues,
    value: string | boolean,
  ) {
    setDialogValues((current) => ({
      ...current,
      [field]: value,

      // عند تغيير الفرع نمسح درج الصندوق السابق
      ...(field === "branch_id"
        ? { cash_register_id: "" }
        : {}),
    }));

    // تحميل أدراج الفرع الجديد
    if (field === "branch_id") {
      void loadCashRegisters(Number(value));
    }
  }

  // حفظ جهاز نقطة البيع
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const branchId = Number(dialogValues.branch_id);
    const cashRegisterId = Number(dialogValues.cash_register_id);

    const terminalName = dialogValues.terminal_name.trim();
    const terminalCode = dialogValues.terminal_code.trim();

    if (
      !branchId ||
      !cashRegisterId ||
      !terminalName ||
      !terminalCode
    ) {
      setDialogError(
        "يرجى تعبئة الحقول المطلوبة واختيار درج الصندوق.",
      );
      return;
    }

    // التأكد من أن درج الصندوق تابع للفرع المختار
    const selectedCashRegister = cashRegisters.find(
      (register) =>
        register.cash_register_id === cashRegisterId &&
        register.branch_id === branchId,
    );

    if (!selectedCashRegister) {
      setDialogError(
        "درج الصندوق المختار لا يتبع الفرع المحدد. يرجى اختياره مرة أخرى.",
      );
      return;
    }

    if (terminalName.length > 120) {
      setDialogError("اسم الجهاز يجب ألا يتجاوز 120 حرفاً.");
      return;
    }

    if (terminalCode.length > 30) {
      setDialogError("رمز الجهاز يجب ألا يتجاوز 30 حرفاً.");
      return;
    }

    if (dialogValues.device_serial.trim().length > 120) {
      setDialogError("الرقم التسلسلي يجب ألا يتجاوز 120 حرفاً.");
      return;
    }

    const payload: PosTerminalPayload = {
      branch_id: branchId,
      cash_register_id: cashRegisterId,
      terminal_name: terminalName,
      terminal_code: terminalCode,
      device_serial: dialogValues.device_serial.trim() || null,
      is_active: dialogValues.is_active,
    };

    try {
      setDialogError("");

      if (dialogMode === "create") {
        const response = await createTerminal(payload);

        setSuccessMessage(
          response.message || "تمت إضافة جهاز نقطة البيع بنجاح.",
        );
      } else if (dialogMode === "edit" && selectedTerminal) {
        const response = await updateTerminal(
          selectedTerminal.terminal_id,
          payload,
        );

        setSuccessMessage(
          response.message || "تم تحديث بيانات الجهاز بنجاح.",
        );
      }

      setDialogOpen(false);
      setSelectedTerminal(null);
      setDialogValues(INITIAL_VALUES);
    } catch (err) {
      setDialogError(
        err instanceof Error
          ? err.message
          : "تعذر حفظ بيانات الجهاز.",
      );
    }
  }

  function askForConfirmation(
    terminal: PosTerminal,
    action: Exclude<ConfirmAction, null>,
  ) {
    setSelectedTerminal(terminal);
    setConfirmAction(action);
    setConfirmOpen(true);
    setActionError("");
  }

  // تنفيذ الحذف أو تغيير الحالة
  async function handleConfirmAction() {
    if (!selectedTerminal || !confirmAction) return;

    try {
      setActionError("");

      if (confirmAction === "delete") {
        const response = await deleteTerminal(
          selectedTerminal.terminal_id,
        );

        setSuccessMessage(
          response.message || "تم حذف الجهاز بنجاح.",
        );
      } else {
        const response = await toggleTerminalStatus(
          selectedTerminal.terminal_id,
        );

        setSuccessMessage(
          response.message || "تم تغيير حالة الجهاز بنجاح.",
        );
      }

      setConfirmOpen(false);
      setConfirmAction(null);
      setSelectedTerminal(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "تعذر تنفيذ العملية.",
      );
    }
  }

  const confirmTitle =
    confirmAction === "delete"
      ? "حذف جهاز نقطة البيع"
      : selectedTerminal?.is_active
        ? "تعطيل جهاز نقطة البيع"
        : "تفعيل جهاز نقطة البيع";

  const confirmMessage =
    confirmAction === "delete"
      ? `هل أنت متأكد من حذف الجهاز "${selectedTerminal?.terminal_name ?? ""}"؟ لا يمكن التراجع عن هذه العملية.`
      : selectedTerminal?.is_active
        ? `هل تريد تعطيل الجهاز "${selectedTerminal?.terminal_name ?? ""}"؟`
        : `هل تريد تفعيل الجهاز "${selectedTerminal?.terminal_name ?? ""}"؟`;

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="أجهزة نقاط البيع"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={openCreateDialog}
            className="h-10 px-4"
            disabled={branches.length === 0}
          >
            <Plus size={18} />
            إضافة جهاز
          </Button>
        }
      />

      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-success/20 bg-success-light px-4 py-3 text-sm text-success"
        >
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="إغلاق"
          >
            ×
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          <span>{actionError}</span>

          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="إغلاق"
          >
            ×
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
            className="font-semibold underline"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      <PosTerminalsStats stats={stats} />

      <TableFilters
        title="قائمة أجهزة نقاط البيع"
        description={`${pagination.total} جهاز`}
      >
        <div className="w-full lg:max-w-sm">
          <SearchInput
            value={filters.search}
            onChange={(value) =>
              updateFilters({ search: value })
            }
            placeholder="ابحث باسم الجهاز أو رمزه أو رقمه التسلسلي..."
            label="البحث عن جهاز"
          />
        </div>

        <div className="w-full sm:w-48">
          <Select
            selectSize="md"
            value={filters.branch_id}
            onChange={(event) =>
              updateFilters({ branch_id: event.target.value })
            }
            placeholder=""
            options={[
              { label: "جميع الفروع", value: "all" },
              ...branches.map((branch) => ({
                label: branch.branch_name,
                value: String(branch.branch_id),
              })),
            ]}
          />
        </div>

        <div className="w-full sm:w-40">
          <Select
            selectSize="md"
            value={filters.status}
            onChange={(event) =>
              updateFilters({
                status: event.target.value as
                  | "all"
                  | "active"
                  | "inactive",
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

        <Button
          type="button"
          variant="filter"
          onClick={() => {
            updateFilters({
              search: "",
              branch_id: "all",
              status: "all",
              page: 1,
            });
          }}
          className="h-10 px-4"
        >
          إعادة تعيين
        </Button>
      </TableFilters>

      <PosTerminalsTable
        terminals={paginatedTerminals}
        loading={loading}
        submitting={submitting}
        currentPage={pagination.current_page}
        totalPages={pagination.last_page}
        totalItems={pagination.total}
        perPage={pagination.per_page}
        onView={(terminal) => void openViewDialog(terminal)}
        onEdit={openEditDialog}
        onToggleStatus={(terminal) =>
          askForConfirmation(terminal, "toggle")
        }
        onDelete={(terminal) =>
          askForConfirmation(terminal, "delete")
        }
        onPageChange={(page) => updateFilters({ page })}
      />

      {terminals.length >= 100 && (
        <p className="text-xs text-text-muted">
          يتم تحميل أول 100 جهاز فقط حالياً. يلزم تطوير الترقيم والبحث
          في الخادم لعرض جميع الأجهزة عند تجاوز هذا العدد.
        </p>
      )}

      {branches.length === 0 && !loading && !error && (
        <p className="rounded-lg border border-warning/20 bg-warning-light px-4 py-3 text-sm text-warning">
          لا توجد فروع متاحة لتسجيل جهاز نقطة بيع. تحققي من الفروع
          وصلاحيات المستخدم.
        </p>
      )}

      <PosTerminalDialog
        open={dialogOpen}
        mode={dialogMode}
        values={dialogValues}
        branches={branches}
        cashRegisters={cashRegisters}
        cashRegistersLoading={cashRegistersLoading}
        cashRegistersError={cashRegistersError}
        submitting={submitting || dialogLoading}
        error={dialogError}
        onClose={closeDialog}
        onSubmit={handleSubmit}
        onChange={handleFormChange}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => {
          if (submitting) return;

          setConfirmOpen(false);
          setConfirmAction(null);
          setSelectedTerminal(null);
          setActionError("");
        }}
        onConfirm={() => void handleConfirmAction()}
        title={confirmTitle}
        message={confirmMessage}
        confirmLabel={
          confirmAction === "delete"
            ? "حذف"
            : selectedTerminal?.is_active
              ? "تعطيل"
              : "تفعيل"
        }
        cancelLabel="إلغاء"
        loading={submitting}
        variant={confirmAction === "delete" ? "danger" : "primary"}
      />
    </div>
  );
}
