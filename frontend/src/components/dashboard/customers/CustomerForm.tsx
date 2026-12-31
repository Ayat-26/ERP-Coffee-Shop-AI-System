
"use client";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import type {
  CustomerPayload,
  CustomerType,
} from "@/types/customer";

interface CustomerFormProps {
  values: CustomerPayload;
  onChange: (values: CustomerPayload) => void;
  submitting?: boolean;
  readOnly?: boolean;
}

const customerTypeOptions = [
  { label: "فرد", value: "INDIVIDUAL" },
  { label: "شركة", value: "CORPORATE" },
];

export default function CustomerForm({
  values,
  onChange,
  submitting = false,
  readOnly = false,
}: CustomerFormProps) {
  function updateField<K extends keyof CustomerPayload>(
    key: K,
    value: CustomerPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <div className="space-y-5">
      <Input
        id="full_name"
        name="full_name"
        label="اسم العميل"
        type="text"
        value={values.full_name}
        onChange={(event) =>
          updateField("full_name", event.target.value)
        }
        placeholder="أدخل اسم العميل"
        disabled={submitting || readOnly}
        required
      />

      <Select
        id="customer_type"
        name="customer_type"
        label="نوع العميل"
        value={values.customer_type}
        onChange={(event) =>
          updateField(
            "customer_type",
            event.target.value as CustomerType
          )
        }
        options={customerTypeOptions}
        placeholder="اختر نوع العميل"
        disabled={submitting || readOnly}
        required
      />

      <Input
        id="phone"
        name="phone"
        label="رقم الهاتف"
        type="tel"
        value={values.phone ?? ""}
        onChange={(event) =>
          updateField("phone", event.target.value || null)
        }
        placeholder="أدخل رقم الهاتف"
        disabled={submitting || readOnly}
      />

      <Input
        id="email"
        name="email"
        label="البريد الإلكتروني"
        type="email"
        value={values.email ?? ""}
        onChange={(event) =>
          updateField("email", event.target.value || null)
        }
        placeholder="example@email.com"
        disabled={submitting || readOnly}
      />

      <Input
        id="tax_no"
        name="tax_no"
        label="الرقم الضريبي"
        type="text"
        value={values.tax_no ?? ""}
        onChange={(event) =>
          updateField("tax_no", event.target.value || null)
        }
        placeholder="أدخل الرقم الضريبي إن وجد"
        disabled={submitting || readOnly}
      />

      <div className="space-y-2">
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-foreground"
        >
          ملاحظات
        </label>

        <textarea
          id="notes"
          name="notes"
          value={values.notes ?? ""}
          onChange={(event) =>
            updateField("notes", event.target.value || null)
          }
          placeholder="ملاحظات إضافية عن العميل"
          rows={3}
          disabled={submitting || readOnly}
          className="w-full resize-y rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted focus:border-primary disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>

      <label className="flex items-center gap-3 rounded-lg bg-surface-secondary p-3">
        <input
          type="checkbox"
          checked={values.is_active ?? true}
          onChange={(event) =>
            updateField("is_active", event.target.checked)
          }
          disabled={submitting || readOnly}
          className="h-4 w-4 accent-primary"
        />

        <span className="text-sm font-medium text-foreground">
          العميل نشط
        </span>
      </label>
    </div>
  );
}
