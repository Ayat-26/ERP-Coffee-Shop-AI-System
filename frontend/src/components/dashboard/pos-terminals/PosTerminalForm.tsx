
"use client";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";

import type { Branch } from "@/types/branch";

import type {
  PosTerminalFormValues,
  CashRegisterOption,
} from "@/types/pos-terminal";

interface PosTerminalFormProps {
  values: PosTerminalFormValues;
  branches: Branch[];
  cashRegisters: CashRegisterOption[];
  cashRegistersLoading: boolean;
  cashRegistersError?: string;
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
  cashRegisters,
  cashRegistersLoading,
  cashRegistersError = "",
  disabled = false,
  readOnly = false,
  onChange,
}: PosTerminalFormProps) {
  const isDisabled = disabled || readOnly;

  const hasBranch = Boolean(values.branch_id);

  return (
    <div className="space-y-4">
      {/* اختيار الفرع */}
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

      {/* اختيار درج الصندوق التابع للفرع */}
      <Select
        name="cash_register_id"
        label="درج الصندوق"
        value={values.cash_register_id}
        onChange={(event) =>
          onChange("cash_register_id", event.target.value)
        }
        options={cashRegisters.map((register) => ({
          label: `${register.register_name} (${register.register_code})`,
          value: String(register.cash_register_id),
        }))}
        placeholder={
          !hasBranch
            ? "اختر الفرع أولاً"
            : cashRegistersLoading
              ? "جارٍ تحميل أدراج الصندوق..."
              : "اختر درج الصندوق"
        }
        required
        disabled={
          isDisabled ||
          !hasBranch ||
          cashRegistersLoading ||
          cashRegisters.length === 0
        }
      />

      {cashRegistersLoading && (
        <p className="text-xs text-text-muted">
          جارٍ تحميل أدراج الصندوق التابعة للفرع...
        </p>
      )}

      {!cashRegistersLoading && cashRegistersError && (
        <p
          role="alert"
          className="text-xs text-danger"
        >
          {cashRegistersError}
        </p>
      )}

      {!cashRegistersLoading &&
        !cashRegistersError &&
        hasBranch &&
        cashRegisters.length === 0 && (
          <p className="text-xs text-warning">
            لا توجد أدراج صندوق نشطة مرتبطة بهذا الفرع.
          </p>
        )}

      {/* اسم الجهاز */}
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

      {/* رمز الجهاز */}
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

      {/* الرقم التسلسلي */}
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

      {/* حالة الجهاز */}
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
