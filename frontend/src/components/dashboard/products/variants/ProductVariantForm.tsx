
"use client";

import Input from "@/components/ui/Input";
import Checkbox from "@/components/ui/Checkbox";

import type {
  ProductVariantPayload,
} from "@/types/product-variant";

interface ProductVariantFormProps {
  values: ProductVariantPayload;
  onChange: (values: ProductVariantPayload) => void;
  submitting?: boolean;
}

export default function ProductVariantForm({
  values,
  onChange,
  submitting = false,
}: ProductVariantFormProps) {
  function updateField<K extends keyof ProductVariantPayload>(
    key: K,
    value: ProductVariantPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <div className="space-y-5">
      <Input
        id="variant_name"
        name="variant_name"
        label="اسم المتغير"
        type="text"
        value={values.variant_name}
        onChange={(event) =>
          updateField("variant_name", event.target.value)
        }
        placeholder="مثال: صغير، وسط، كبير"
        disabled={submitting}
        required
        maxLength={150}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="variant_sku"
          name="sku"
          label="رمز SKU"
          type="text"
          value={values.sku ?? ""}
          onChange={(event) =>
            updateField("sku", event.target.value || null)
          }
          placeholder="أدخل رمز SKU"
          disabled={submitting}
          maxLength={100}
        />

        <Input
          id="variant_barcode"
          name="barcode"
          label="الباركود"
          type="text"
          value={values.barcode ?? ""}
          onChange={(event) =>
            updateField("barcode", event.target.value || null)
          }
          placeholder="أدخل الباركود"
          disabled={submitting}
          maxLength={100}
        />
      </div>

      <div className="rounded-lg border border-border bg-surface-secondary/50 p-4">
        <Checkbox
          name="is_active"
          label="متغير نشط"
          description="يمكن استخدام المتغير النشط في عمليات البيع."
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
