
"use client";

import Input from "@/components/ui/Input";

import type { CustomerAddressPayload } from "@/types/customer";

interface CustomerAddressFormProps {
  values: CustomerAddressPayload;
  onChange: (values: CustomerAddressPayload) => void;
  submitting?: boolean;
}

export default function CustomerAddressForm({
  values,
  onChange,
  submitting = false,
}: CustomerAddressFormProps) {
  function updateField<K extends keyof CustomerAddressPayload>(
    key: K,
    value: CustomerAddressPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <div className="space-y-5">
      <Input
        id="label"
        name="label"
        label="اسم العنوان"
        type="text"
        value={values.label ?? ""}
        onChange={(event) =>
          updateField("label", event.target.value || null)
        }
        placeholder="مثال: المنزل، العمل"
        disabled={submitting}
      />

      <div className="space-y-2">
        <label
          htmlFor="address_text"
          className="block text-sm font-medium text-foreground"
        >
          العنوان بالتفصيل
        </label>

        <textarea
          id="address_text"
          name="address_text"
          value={values.address_text}
          onChange={(event) =>
            updateField("address_text", event.target.value)
          }
          placeholder="أدخل العنوان بالتفصيل"
          rows={3}
          required
          disabled={submitting}
          className="w-full resize-y rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-text-muted focus:border-primary disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>

      <Input
        id="city"
        name="city"
        label="المدينة"
        type="text"
        value={values.city ?? ""}
        onChange={(event) =>
          updateField("city", event.target.value || null)
        }
        placeholder="أدخل المدينة"
        disabled={submitting}
      />

      <Input
        id="landmark"
        name="landmark"
        label="علامة مميزة"
        type="text"
        value={values.landmark ?? ""}
        onChange={(event) =>
          updateField("landmark", event.target.value || null)
        }
        placeholder="مثال: بجانب المستشفى"
        disabled={submitting}
      />

      <label className="flex items-center gap-3 rounded-lg bg-surface-secondary p-3">
        <input
          type="checkbox"
          checked={values.is_default ?? false}
          onChange={(event) =>
            updateField("is_default", event.target.checked)
          }
          disabled={submitting}
          className="h-4 w-4 accent-primary"
        />

        <span className="text-sm font-medium text-foreground">
          تعيين كعنوان افتراضي
        </span>
      </label>
    </div>
  );
}
