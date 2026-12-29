"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import WorkShiftForm from "./WorkShiftForm";

import type {
  WorkShift,
  WorkShiftPayload,
} from "@/types/work-shift";

export type WorkShiftDialogMode = "create" | "edit" | "view";

interface WorkShiftDialogProps {
  open: boolean;
  mode: WorkShiftDialogMode;
  workShift: WorkShift | null;
  onClose: () => void;
  onSubmit: (values: WorkShiftPayload) => Promise<boolean>;
  submitting?: boolean;
}

const initialValues: WorkShiftPayload = {
  branch_id: 0,
  shift_name: "",
  start_time: "08:00",
  end_time: "16:00",
  break_minutes: 30,
  is_active: true,
};

export default function WorkShiftDialog({
  open,
  mode,
  workShift,
  onClose,
  onSubmit,
  submitting = false,
}: WorkShiftDialogProps) {
  const [values, setValues] =
    useState<WorkShiftPayload>(initialValues);

  useEffect(() => {
    if (!open) return;

    if (mode === "create" || !workShift) {
      setValues(initialValues);
      return;
    }

    setValues({
      branch_id: workShift.branch_id,
      shift_name: workShift.shift_name,
      start_time: workShift.start_time.slice(0, 5),
      end_time: workShift.end_time.slice(0, 5),
      break_minutes: workShift.break_minutes,
      is_active: workShift.is_active,
    });
  }, [open, mode, workShift]);

  function handleChange(nextValues: WorkShiftPayload) {
    setValues(nextValues);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (mode === "view") return;

    const success = await onSubmit({
      ...values,
      shift_name: values.shift_name.trim(),
    });

    if (success) {
      onClose();
    }
  }

  const isViewMode = mode === "view";

  const titles: Record<WorkShiftDialogMode, string> = {
    create: "إضافة قالب وردية",
    edit: "تعديل قالب الوردية",
    view: "تفاصيل قالب الوردية",
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={titles[mode]}
      loading={submitting}
      disabled={
        isViewMode ||
        !values.branch_id ||
        !values.shift_name.trim() ||
        !values.start_time ||
        !values.end_time
      }
      showSubmit={!isViewMode}
      submitLabel={
        mode === "create" ? "إضافة الوردية" : "حفظ التعديلات"
      }
      cancelLabel={isViewMode ? "إغلاق" : "إلغاء"}
      loadingLabel="جارٍ الحفظ..."
      size="md"
    >
      <WorkShiftForm
        workShift={workShift}
        values={values}
        onChange={handleChange}
        submitting={submitting}
        readOnly={isViewMode}
      />
    </FormDialog>
  );
}