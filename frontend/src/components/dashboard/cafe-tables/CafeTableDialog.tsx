"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  Hash,
  Armchair,
  Users,
  Store,
  ClipboardList,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import CafeTableForm from "./CafeTableForm";

import type {
  CafeTable,
  CafeTablePayload,
  CafeTableStatus,
} from "@/types/cafe-table";

interface CafeTableDialogProps {
  open: boolean;
  table: CafeTable | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: CafeTablePayload) => Promise<void>;
}

const emptyValues: CafeTablePayload = {
  branch_id: 0,
  table_code: "",
  capacity: 4,
  status: "AVAILABLE",
};

const statusConfig: Record<
  CafeTableStatus,
  { label: string; variant: "success" | "danger" | "warning" | "neutral" }
> = {
  AVAILABLE: {
    label: "متاحة",
    variant: "success",
  },
  OCCUPIED: {
    label: "مشغولة",
    variant: "danger",
  },
  RESERVED: {
    label: "محجوزة",
    variant: "warning",
  },
  OUT_OF_SERVICE: {
    label: "خارج الخدمة",
    variant: "neutral",
  },
};

const numberFormatter = new Intl.NumberFormat("en-US");

export default function CafeTableDialog({
  open,
  table,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: CafeTableDialogProps) {
  const [values, setValues] =
    useState<CafeTablePayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (table) {
      setValues({
        branch_id: table.branch_id,
        table_code: table.table_code,
        capacity: table.capacity,
        status: table.status,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, table]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const tableCode = values.table_code.trim();

    if (
      !tableCode ||
      values.branch_id <= 0 ||
      values.capacity <= 0 ||
      isView
    ) {
      return;
    }

    await onSubmit({
      ...values,
      table_code: tableCode,
    });
  }

  function handleClose() {
    if (submitting) return;

    setValues(emptyValues);
    onClose();
  }

  if (isView) {
    const config = table
      ? statusConfig[table.status]
      : null;

    return (
      <FormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title="تفاصيل الطاولة"
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {table && config && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground" dir="rtl">
                  {table.table_code}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  طاولة في {table.branch?.branch_name ?? "الفرع"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم الطاولة</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {table.table_code}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Armchair size={16} />
                  <span className="text-xs">معرّف الطاولة</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {numberFormatter.format(table.table_id)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Store size={16} />
                  <span className="text-xs">الفرع</span>
                </div>

                <p className="font-semibold text-foreground">
                  {table.branch?.branch_name ?? "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Users size={16} />
                  <span className="text-xs">السعة</span>
                </div>

                <p className="font-semibold text-foreground">
                  {numberFormatter.format(table.capacity)} أشخاص
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <ClipboardList size={16} />
                  <span className="text-xs">الطلبات المرتبطة</span>
                </div>

                <p className="font-semibold text-foreground">
                  {numberFormatter.format(table.orders_count ?? 0)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 text-xs text-text-muted">
                  الحالة
                </div>

                <StatusBadge
                  label={config.label}
                  variant={config.variant}
                />
              </div>
            </div>
          </div>
        )}
      </FormDialog>
    );
  }

  return (
    <FormDialog
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      title={isEdit ? "تعديل بيانات الطاولة" : "إضافة طاولة جديدة"}
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة الطاولة"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={
        !values.table_code.trim() ||
        values.branch_id <= 0 ||
        values.capacity <= 0
      }
      size="md"
    >
      <CafeTableForm
        table={table}
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}