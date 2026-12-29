
"use client";

import { useEffect, useState, type FormEvent } from "react";

import {
  Eye,
  Hash,
  UserRound,
  Phone,
  Bike,
  Car,
  Truck,
  BikeIcon,
  FileText,
} from "lucide-react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import PersonnelForm from "./PersonnelForm";

import type {
  DeliveryPersonnel,
  PersonnelPayload,
  DeliveryVehicleType,
} from "@/types/delivery";

interface PersonnelDialogProps {
  open: boolean;
  personnel: DeliveryPersonnel | null;
  submitting: boolean;
  mode?: "create" | "edit" | "view";
  onClose: () => void;
  onSubmit: (payload: PersonnelPayload) => Promise<void>;
}

const emptyValues: PersonnelPayload = {
  full_name: "",
  phone: "",
  vehicle_type: null,
  vehicle_plate: "",
  is_active: true,
};

const vehicleConfig: Record<
  DeliveryVehicleType,
  { label: string; icon: typeof Bike }
> = {
  MOTORCYCLE: {
    label: "دراجة نارية",
    icon: Bike,
  },
  CAR: {
    label: "سيارة",
    icon: Car,
  },
  BICYCLE: {
    label: "دراجة هوائية",
    icon: BikeIcon,
  },
  OTHER: {
    label: "أخرى",
    icon: Truck,
  },
};

const numberFormatter = new Intl.NumberFormat("en-US");

export default function PersonnelDialog({
  open,
  personnel,
  submitting,
  mode = "create",
  onClose,
  onSubmit,
}: PersonnelDialogProps) {
  const [values, setValues] =
    useState<PersonnelPayload>(emptyValues);

  const isView = mode === "view";
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (personnel) {
      setValues({
        full_name: personnel.full_name,
        phone: personnel.phone ?? "",
        vehicle_type:
          (personnel.vehicle_type as DeliveryVehicleType | null) ?? null,
        vehicle_plate: personnel.vehicle_plate ?? "",
        is_active: personnel.is_active,
      });
    } else {
      setValues(emptyValues);
    }
  }, [open, personnel]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isView || !values.full_name.trim()) {
      return;
    }

    await onSubmit({
      ...values,
      full_name: values.full_name.trim(),
      phone: values.phone?.trim() || null,
      vehicle_plate: values.vehicle_plate?.trim() || null,
    });
  }

  function handleClose() {
    if (submitting) return;

    setValues(emptyValues);
    onClose();
  }

  if (isView) {
    const vehicle = personnel?.vehicle_type
      ? vehicleConfig[
          personnel.vehicle_type as DeliveryVehicleType
        ]
      : null;

    const VehicleIcon = vehicle?.icon ?? Truck;

    return (
      <FormDialog
        open={open}
        onClose={handleClose}
        onSubmit={handleSubmit}
        title="تفاصيل مندوب التوصيل"
        cancelLabel="إغلاق"
        showSubmit={false}
        size="md"
      >
        {personnel && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Eye size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {personnel.full_name}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  مندوب توصيل #
                  {numberFormatter.format(personnel.delivery_person_id)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Hash size={16} />
                  <span className="text-xs">رقم المندوب</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {numberFormatter.format(personnel.delivery_person_id)}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <UserRound size={16} />
                  <span className="text-xs">اسم المندوب</span>
                </div>

                <p className="font-semibold text-foreground">
                  {personnel.full_name}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <Phone size={16} />
                  <span className="text-xs">رقم الهاتف</span>
                </div>

                <p className="font-semibold text-foreground" dir="rtl">
                  {personnel.phone || "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <VehicleIcon size={16} />
                  <span className="text-xs">وسيلة التوصيل</span>
                </div>

                <p className="font-semibold text-foreground">
                  {vehicle?.label ?? "غير محددة"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 flex items-center gap-2 text-text-muted">
                  <FileText size={16} />
                  <span className="text-xs">رقم لوحة المركبة</span>
                </div>

                <p className="font-semibold text-foreground">
                  {personnel.vehicle_plate || "غير محدد"}
                </p>
              </div>

              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 text-xs text-text-muted">
                  حالة المندوب
                </div>

                <StatusBadge
                  label={personnel.is_active ? "نشط" : "غير نشط"}
                  variant={personnel.is_active ? "success" : "danger"}
                />
              </div>

              <div className="rounded-lg border border-border p-4 sm:col-span-2">
                <div className="mb-2 text-xs text-text-muted">
                  عدد عمليات التوصيل
                </div>

                <p className="font-semibold text-foreground">
                  {numberFormatter.format(
                    personnel.deliveries_count ?? 0
                  )}
                </p>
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
      title={
        isEdit
          ? "تعديل بيانات مندوب التوصيل"
          : "إضافة مندوب توصيل جديد"
      }
      submitLabel={isEdit ? "حفظ التعديلات" : "إضافة المندوب"}
      loadingLabel="جارٍ الحفظ..."
      loading={submitting}
      disabled={!values.full_name.trim()}
      size="md"
    >
      <PersonnelForm
        values={values}
        onChange={setValues}
        submitting={submitting}
        readOnly={false}
      />
    </FormDialog>
  );
}
