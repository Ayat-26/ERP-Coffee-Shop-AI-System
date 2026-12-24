
"use client";

import { useMemo } from "react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";

import { useUnitsOfMeasure } from "@/hooks/useUnitsOfMeasure";

import type {
  Ingredient,
  IngredientPayload,
} from "@/types/ingredient";

interface IngredientFormProps {
  ingredient: Ingredient | null;
  values: IngredientPayload;
  onChange: (values: IngredientPayload) => void;
  submitting: boolean;
}

export default function IngredientForm({
  ingredient,
  values,
  onChange,
  submitting,
}: IngredientFormProps) {
  const {
    units,
    loading: unitsLoading,
    error: unitsError,
  } = useUnitsOfMeasure();

  const unitOptions = useMemo(
    () =>
      units.map((unit) => ({
        label: `${unit.uom_name}${
          unit.abbreviation ? ` (${unit.abbreviation})` : ""
        }`,
        value: String(unit.uom_id),
      })),
    [units]
  );

  /**
   * تحديث إحدى قيم النموذج.
   */
  function updateField<K extends keyof IngredientPayload>(
    key: K,
    value: IngredientPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <div className="space-y-5">
      {/* بيانات المكون الأساسية */}
      <div>
        <h3 className="mb-3 text-sm font-bold text-foreground">
          البيانات الأساسية
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="ingredient_code"
            name="ingredient_code"
            label="رمز المكون"
            value={values.ingredient_code}
            onChange={(event) =>
              updateField("ingredient_code", event.target.value)
            }
            placeholder="مثال: ING-001"
            disabled={submitting}
            required
            maxLength={100}
          />

          <Input
            id="ingredient_name"
            name="ingredient_name"
            label="اسم المكون"
            value={values.ingredient_name}
            onChange={(event) =>
              updateField("ingredient_name", event.target.value)
            }
            placeholder="أدخل اسم المكون"
            disabled={submitting}
            required
            maxLength={255}
          />
        </div>
      </div>

      {/* بيانات المخزون */}
      <div>
        <h3 className="mb-3 text-sm font-bold text-foreground">
          بيانات المخزون
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="stock_uom_id"
            name="stock_uom_id"
            label="وحدة القياس"
            value={
              values.stock_uom_id
                ? String(values.stock_uom_id)
                : ""
            }
            onChange={(event) =>
              updateField(
                "stock_uom_id",
                event.target.value
                  ? Number(event.target.value)
                  : 0
              )
            }
            options={unitOptions}
            placeholder={
              unitsLoading
                ? "جارٍ تحميل وحدات القياس..."
                : "اختر وحدة القياس"
            }
            disabled={submitting || unitsLoading}
            required
            error={unitsError ?? undefined}
            hint="حدد وحدة القياس الأساسية لتخزين هذا المكون."
          />

          <Input
            id="minimum_quantity"
            name="minimum_quantity"
            label="الحد الأدنى للمخزون"
            type="number"
            min="0"
            step="any"
            value={String(values.minimum_quantity)}
            onChange={(event) =>
              updateField(
                "minimum_quantity",
                event.target.value === ""
                  ? 0
                  : Number(event.target.value)
              )
            }
            placeholder="0"
            disabled={submitting}
            required
          />
        </div>
      </div>

      {/* حالة المكون */}
      <div className="rounded-xl border border-border p-4">
        <Checkbox
          name="is_active"
          label="مكون نشط"
          description="عند تفعيل هذا الخيار سيكون المكون متاحًا للاستخدام في الوصفات والإنتاج."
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
