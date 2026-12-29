
"use client";

import { useEffect, useState, type FormEvent } from "react";

import {
  Eye,
  Hash,
  Package,
  UserRound,
  Phone,
  Store,
  MapPin,
  Truck,
  CalendarDays,
  Clock,
  FileText,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import DeliveryForm from "./DeliveryForm";

import type {
  Delivery,
  DeliveryPayload,
  DeliveryUpdatePayload,
  DeliveryStatus,
} from "@/types/delivery";

interface DeliveryDialogProps {
  open: boolean;
  delivery: Delivery | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (
    payload: DeliveryPayload | DeliveryUpdatePayload
  ) => Promise<void>;
}

const emptyValues: DeliveryPayload = {
  order_id: 0,
  address_id: 0,
  delivery_person_id: null,
  notes: "",
};

const statusConfig: Record<
  DeliveryStatus,
  {
    label: string;
    variant: "success" | "danger" | "warning" | "info" | "neutral";
  }
> = {
  PENDING: {
    label: "قيد الانتظار",
    variant: "warning",
  },
  ASSIGNED: {
    label: "تم تعيين مندوب",
    variant: "info",
  },
  PICKED_UP: {
    label: "تم استلام الطلب",
    variant: "info",
  },
  ON_THE_WAY: {
    label: "في الطريق",
    variant: "warning",
  },
  DELIVERED: {
    label: "تم التوصيل",
    variant: "success",
  },
  FAILED: {
    label: "فشل التوصيل",
    variant: "danger",
  },
  CANCELLED: {
    label: "ملغي",
    variant: "neutral",
  },
};

const numberFormatter = new Intl.NumberFormat("en-US");

function formatDateTime(value?: string | null) {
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

export default function DeliveryDialog({
  open,
  delivery,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: DeliveryDialogProps) {
  const [values, setValues] =
    useState<DeliveryPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (delivery) {
      setValues({
        order_id: delivery.order_id,
        address_id: delivery.address_id,
        delivery_person_id: delivery.delivery_person_id,
        notes: delivery.notes ?? "",
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, delivery]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      isView ||
      values.order_id <= 0 ||
      values.address_id <= 0
    ) {
      return;
    }

    if (isEdit) {
      await onSubmit({
        address_id: values.address_id,
        delivery_person_id: values.delivery_person_id,
        notes: values.notes,
      });
      return;
    }

    await onSubmit(values);
  }

  function handleClose() {
    if (submitting) return;

    setValues(emptyValues);
    onClose();
  }

  if (isView) {
    const config = delivery
      ? statusConfig[delivery.status]
      : null;

    return (
      <FormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title="تفاصيل عملية التوصيل"
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {delivery && config && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  عملية التوصيل #
                  {numberFormatter.format(delivery.delivery_id)}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  الطلب: {delivery.order?.order_no ?? "غير محدد"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم التوصيل</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {numberFormatter.format(delivery.delivery_id)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Package size={16} />
                  <span className="text-xs">رقم الطلب</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {delivery.order?.order_no ?? "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <UserRound size={16} />
                  <span className="text-xs">العميل</span>
                </div>

                <p className="font-semibold text-foreground">
                  {delivery.order?.customer?.full_name ?? "غير محدد"}
                </p>

                {delivery.order?.customer?.phone && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-text-muted" dir="rtl">
                    <Phone size={13} />
                    {delivery.order.customer.phone}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Store size={16} />
                  <span className="text-xs">الفرع</span>
                </div>

                <p className="font-semibold text-foreground">
                  {delivery.order?.branch?.branch_name ?? "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4 sm:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <MapPin size={16} />
                  <span className="text-xs">عنوان التوصيل</span>
                </div>

                <p className="font-semibold text-foreground">
                  {delivery.address?.label ?? "العنوان"}
                </p>

                <p className="mt-1 text-sm text-text-secondary">
                  {delivery.address?.address_text ?? "غير محدد"}
                </p>

                {delivery.address?.city && (
                  <p className="mt-1 text-xs text-text-muted">
                    المدينة: {delivery.address.city}
                  </p>
                )}

                {delivery.address?.landmark && (
                  <p className="mt-1 text-xs text-text-muted">
                    معلم قريب: {delivery.address.landmark}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Truck size={16} />
                  <span className="text-xs">مندوب التوصيل</span>
                </div>

              <p className="font-semibold text-foreground">
  {delivery.delivery_personnel?.full_name ?? "غير معين"}
</p>

{delivery.delivery_personnel?.phone && (
  <p className="mt-1 text-xs text-text-muted" dir="rtl">
    {delivery.delivery_personnel.phone}
  </p>
)}

{delivery.delivery_personnel?.vehicle_type && (
  <p className="mt-1 text-xs text-text-muted">
    نوع المركبة: {delivery.delivery_personnel.vehicle_type}
  </p>
)}

{delivery.delivery_personnel?.vehicle_plate && (
  <p className="mt-1 text-xs text-text-muted" dir="rtl">
    رقم اللوحة: {delivery.delivery_personnel.vehicle_plate}
  </p>
)}
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 text-xs text-text-muted">
                  حالة التوصيل
                </div>

                <StatusBadge
                  label={config.label}
                  variant={config.variant}
                />
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <CalendarDays size={16} />
                  <span className="text-xs">وقت تعيين المندوب</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {formatDateTime(delivery.assigned_at)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Clock size={16} />
                  <span className="text-xs">وقت إتمام التوصيل</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {formatDateTime(delivery.delivered_at)}
                </p>
              </div>

              {delivery.notes && (
                <div className="rounded-lg border border-border p-4 sm:col-span-2">
                  <div className="mb-2 flex items-center gap-2 text-text-muted">
                    <FileText size={16} />
                    <span className="text-xs">ملاحظات</span>
                  </div>

                  <p className="whitespace-pre-wrap text-sm text-foreground">
                    {delivery.notes}
                  </p>
                </div>
              )}
            </div>

            {delivery.statusHistory &&
              delivery.statusHistory.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-foreground">
                    سجل حالات التوصيل
                  </h4>

                  <div className="space-y-3">
                    {delivery.statusHistory.map((history, index) => {
                      const historyConfig =
                        statusConfig[history.new_status];

                      return (
                        <div
                          key={history.status_history_id ?? index}
                          className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
                        >
                          <div className="min-w-0">
                            <StatusBadge
                              label={historyConfig.label}
                              variant={historyConfig.variant}
                            />

                            {history.notes && (
                              <p className="mt-2 text-sm text-text-secondary">
                                {history.notes}
                              </p>
                            )}

                            {history.creator?.full_name && (
                              <p className="mt-1 text-xs text-text-muted">
                                بواسطة: {history.creator.full_name}
                              </p>
                            )}
                          </div>

                          <span className="shrink-0 text-xs text-text-muted" dir="rtl">
                            {formatDateTime(history.created_at)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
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
      title={isEdit ? "تعديل عملية التوصيل" : "إنشاء عملية توصيل"}
      submitLabel={isEdit ? "حفظ التعديلات" : "إنشاء التوصيل"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={
        values.order_id <= 0 ||
        values.address_id <= 0
      }
      size="md"
    >
      <DeliveryForm
        values={values}
        onChange={setValues}
        submitting={submitting}
        mode={mode}
        delivery={delivery}
      />
    </FormDialog>
  );
}
