
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  Hash,
  CalendarDays,
  Clock,
  Users,
  Store,
  Armchair,
  UserRound,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import ReservationForm from "./ReservationForm";

import type {
  Reservation,
  ReservationPayload,
  ReservationStatus,
} from "@/types/reservation";

interface ReservationDialogProps {
  open: boolean;
  reservation: Reservation | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: ReservationPayload) => Promise<void>;
}

const emptyValues: ReservationPayload = {
  branch_id: 0,
  table_id: 0,
  customer_id: 0,
  start_at: "",
  end_at: "",
  guests_count: 2,
  status: "PENDING",
};

const statusConfig: Record<
  ReservationStatus,
  {
    label: string;
    variant: "success" | "danger" | "warning" | "neutral";
  }
> = {
  PENDING: {
    label: "قيد الانتظار",
    variant: "warning",
  },
  CONFIRMED: {
    label: "مؤكد",
    variant: "success",
  },
  SEATED: {
    label: "تم التسكين",
    variant: "success",
  },
  COMPLETED: {
    label: "مكتمل",
    variant: "neutral",
  },
  CANCELLED: {
    label: "ملغي",
    variant: "danger",
  },
  NO_SHOW: {
    label: "لم يحضر",
    variant: "danger",
  },
};

const numberFormatter = new Intl.NumberFormat("en-US");

function formatDateTime(value: string) {
  if (!value) return "غير محدد";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function ReservationDialog({
  open,
  reservation,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: ReservationDialogProps) {
  const [values, setValues] =
    useState<ReservationPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (reservation) {
      setValues({
        branch_id: reservation.branch_id,
        table_id: reservation.table_id,
        customer_id: reservation.customer_id,
        start_at: reservation.start_at
          ? reservation.start_at.slice(0, 16)
          : "",
        end_at: reservation.end_at
          ? reservation.end_at.slice(0, 16)
          : "",
        guests_count: reservation.guests_count,
        status: reservation.status,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, reservation]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      isView ||
      values.branch_id <= 0 ||
      values.table_id <= 0 ||
      values.customer_id <= 0 ||
      !values.start_at ||
      !values.end_at ||
      values.guests_count <= 0
    ) {
      return;
    }

    if (
      new Date(values.end_at).getTime() <=
      new Date(values.start_at).getTime()
    ) {
      return;
    }

    await onSubmit({
      ...values,
      status: values.status ?? "PENDING",
    });
  }

  function handleClose() {
    if (submitting) return;

    setValues(emptyValues);
    onClose();
  }

  if (isView) {
    const config = reservation
      ? statusConfig[reservation.status]
      : null;

    return (
      <FormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title="تفاصيل الحجز"
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {reservation && config && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  الحجز #{numberFormatter.format(
                    reservation.reservation_id
                  )}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  {reservation.customer?.full_name ?? "عميل"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم الحجز</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {numberFormatter.format(reservation.reservation_id)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <UserRound size={16} />
                  <span className="text-xs">العميل</span>
                </div>

                <p className="font-semibold text-foreground">
                  {reservation.customer?.full_name ?? "غير محدد"}
                </p>

                {reservation.customer?.phone && (
                  <p className="mt-1 text-xs text-text-muted" dir="rtl">
                    {reservation.customer.phone}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Store size={16} />
                  <span className="text-xs">الفرع</span>
                </div>

                <p className="font-semibold text-foreground">
                  {reservation.branch?.branch_name ?? "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Armchair size={16} />
                  <span className="text-xs">الطاولة</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {reservation.table?.table_code ?? "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <CalendarDays size={16} />
                  <span className="text-xs">بداية الحجز</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {formatDateTime(reservation.start_at)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Clock size={16} />
                  <span className="text-xs">نهاية الحجز</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {formatDateTime(reservation.end_at)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Users size={16} />
                  <span className="text-xs">عدد الضيوف</span>
                </div>

                <p className="font-semibold text-foreground">
                  {numberFormatter.format(reservation.guests_count)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 text-xs text-text-muted">
                  حالة الحجز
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
      title={isEdit ? "تعديل بيانات الحجز" : "إضافة حجز جديد"}
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة الحجز"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={
        !values.branch_id ||
        !values.table_id ||
        !values.customer_id ||
        !values.start_at ||
        !values.end_at ||
        values.guests_count <= 0 ||
        new Date(values.end_at).getTime() <=
          new Date(values.start_at).getTime()
      }
      size="md"
    >
      <ReservationForm
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}
