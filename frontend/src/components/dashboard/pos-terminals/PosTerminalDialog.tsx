
"use client";

import type { FormEvent } from "react";

import FormDialog from "@/components/dashboard/forms/FormDialog";

import PosTerminalForm from "./PosTerminalForm";

import type { Branch } from "@/types/branch";
import type {
  PosTerminalFormValues,
} from "@/types/pos-terminal";

type PosTerminalDialogMode = "create" | "edit" | "view";

interface PosTerminalDialogProps {
  open: boolean;
  mode: PosTerminalDialogMode;
  values: PosTerminalFormValues;
  branches: Branch[];
  submitting: boolean;
  error?: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onChange: (
    field: keyof PosTerminalFormValues,
    value: string | boolean,
  ) => void;
}

const TITLES: Record<PosTerminalDialogMode, string> = {
  create: "إضافة جهاز نقطة بيع",
  edit: "تعديل جهاز نقطة بيع",
  view: "تفاصيل جهاز نقطة البيع",
};

const DESCRIPTIONS: Record<PosTerminalDialogMode, string> = {
  create: "أدخلي بيانات الجهاز وحددي الفرع التابع له.",
  edit: "عدّلي بيانات الجهاز ثم احفظي التغييرات.",
  view: "عرض بيانات جهاز نقطة البيع.",
};

export default function PosTerminalDialog({
  open,
  mode,
  values,
  branches,
  submitting,
  error = "",
  onClose,
  onSubmit,
  onChange,
}: PosTerminalDialogProps) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      title={TITLES[mode]}
      description={DESCRIPTIONS[mode]}
      loading={submitting}
      disabled={submitting}
      submitLabel={mode === "edit" ? "حفظ التعديلات" : "إضافة الجهاز"}
      loadingLabel="جارٍ الحفظ..."
      showSubmit={mode !== "view"}
      size="md"
    >
      <div className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-danger/20 bg-danger-light px-3 py-2 text-sm text-danger"
          >
            {error}
          </div>
        )}

        <PosTerminalForm
          values={values}
          branches={branches}
          disabled={submitting}
          readOnly={mode === "view"}
          onChange={onChange}
        />
      </div>
    </FormDialog>
  );
}
