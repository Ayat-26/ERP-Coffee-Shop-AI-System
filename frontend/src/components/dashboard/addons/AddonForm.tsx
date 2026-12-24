
"use client";

import Input from "@/components/ui/Input";
import Checkbox from "@/components/ui/Checkbox";

import type {
  Addon,
  AddonPayload,
} from "@/types/addon";

interface AddonFormProps {
  addon: Addon | null;
  values: AddonPayload;
  onChange: (values: AddonPayload) => void;
  submitting?: boolean;
}

export default function AddonForm({
  addon,
  values,
  onChange,
  submitting = false,
}: AddonFormProps) {
  function updateField<K extends keyof AddonPayload>(
    key: K,
    value: AddonPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <div className="space-y-5">
      {/* Addon Name */}
      <Input
        id="addon_name"
        name="addon_name"
        label="اسم الإضافة"
        type="text"
        value={values.addon_name}
        onChange={(event) =>
          updateField("addon_name", event.target.value)
        }
        placeholder="مثال: جبنة إضافية، صوص، زيتون..."
        disabled={submitting}
        required
        maxLength={255}
      />

      {/* Addon Price */}
      <Input
        id="price"
        name="price"
        label="سعر الإضافة"
        type="number"
        value={String(values.price)}
        onChange={(event) => {
          const value = event.target.value;

          updateField(
            "price",
            value === "" ? 0 : Number(value)
          );
        }}
        placeholder="أدخل سعر الإضافة"
        disabled={submitting}
        required
      />

      <p className="-mt-3 text-xs text-text-muted">
        هذا السعر موحد للإضافة في جميع المنتجات المرتبطة بها.
      </p>

      {/* Active Status */}
      <div className="rounded-lg border border-border bg-surface-secondary/50 p-4">
        <Checkbox
          name="is_active"
          label="إضافة نشطة"
          description="يمكن استخدام الإضافة النشطة عند ربطها بالمنتجات."
          checked={values.is_active}
          onChange={(event) =>
            updateField("is_active", event.target.checked)
          }
          disabled={submitting}
        />
      </div>
    </div>
  );
}
