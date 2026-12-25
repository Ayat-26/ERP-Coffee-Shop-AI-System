
"use client";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";

import type { Branch } from "@/types/branch";
import type { PosTerminalFormValues } from "@/types/pos-terminal";

interface PosTerminalFormProps {
  values: PosTerminalFormValues;
  branches: Branch[];
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (
    field: keyof PosTerminalFormValues,
    value: string | boolean,
  ) => void;
}

export default function PosTerminalForm({
  values,
  branches,
  disabled = false,
  readOnly = false,
  onChange,
}: PosTerminalFormProps) {
  const isDisabled = disabled || readOnly;

  return (
    <div className="space-y-4">
      <Select
        name="branch_id"
        label="الفرع"
        value={values.branch_id}
        onChange={(event) =>
          onChange("branch_id", event.target.value)
        }
        options={branches.map((branch) => ({
          label: branch.branch_name,
          value: String(branch.branch_id),
        }))}
        placeholder="اختر الفرع"
        required
        disabled={isDisabled}
      />

      <Input
        name="terminal_name"
        label="اسم الجهاز"
        type="text"
        value={values.terminal_name}
        onChange={(event) =>
          onChange("terminal_name", event.target.value)
        }
        placeholder="مثال: جهاز الكاشير الرئيسي"
        required
        maxLength={120}
        disabled={isDisabled}
      />

      <Input
        name="terminal_code"
        label="رمز الجهاز"
        type="text"
        value={values.terminal_code}
        onChange={(event) =>
          onChange("terminal_code", event.target.value)
        }
        placeholder="مثال: POS-001"
        required
        maxLength={30}
        disabled={isDisabled}
      />

      <Input
        name="device_serial"
        label="الرقم التسلسلي"
        type="text"
        value={values.device_serial}
        onChange={(event) =>
          onChange("device_serial", event.target.value)
        }
        placeholder="الرقم التسلسلي للجهاز (اختياري)"
        maxLength={120}
        disabled={isDisabled}
      />

      <Checkbox
        name="is_active"
        label="الجهاز نشط"
        description="عند تفعيل هذا الخيار يصبح الجهاز متاحاً للاستخدام."
        checked={values.is_active}
        onChange={(event) =>
          onChange("is_active", event.target.checked)
        }
        disabled={isDisabled}
      />
    </div>
  );
}
