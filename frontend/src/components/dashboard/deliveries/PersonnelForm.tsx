
"use client";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import type {
  PersonnelPayload,
  DeliveryVehicleType,
} from "@/types/delivery";

interface PersonnelFormProps {
  values: PersonnelPayload;
  onChange: (values: PersonnelPayload) => void;
  submitting?: boolean;
  readOnly?: boolean;
}

const vehicleOptions = [
  { label: "دراجة نارية", value: "MOTORCYCLE" },
  { label: "سيارة", value: "CAR" },
  { label: "دراجة هوائية", value: "BICYCLE" },
  { label: "أخرى", value: "OTHER" },
];

const activeOptions = [
  { label: "نشط", value: "true" },
  { label: "غير نشط", value: "false" },
];

export default function PersonnelForm({
  values,
  onChange,
  submitting = false,
  readOnly = false,
}: PersonnelFormProps) {
  function updateField<K extends keyof PersonnelPayload>(
    key: K,
    value: PersonnelPayload[K]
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
        label="اسم المندوب"
        type="text"
        value={values.full_name}
        onChange={(event) =>
          updateField("full_name", event.target.value)
        }
        placeholder="أدخل الاسم الكامل للمندوب"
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
        placeholder="مثال: 777000000"
        disabled={submitting || readOnly}
      />

      <Select
        id="vehicle_type"
        name="vehicle_type"
        label="نوع وسيلة التوصيل"
        value={values.vehicle_type ?? ""}
        onChange={(event) =>
          updateField(
            "vehicle_type",
            event.target.value
              ? (event.target.value as DeliveryVehicleType)
              : null
          )
        }
        options={vehicleOptions}
        placeholder="اختر نوع الوسيلة"
        disabled={submitting || readOnly}
      />

      <Input
        id="vehicle_plate"
        name="vehicle_plate"
        label="رقم لوحة المركبة"
        type="text"
        value={values.vehicle_plate ?? ""}
        onChange={(event) =>
          updateField("vehicle_plate", event.target.value || null)
        }
        placeholder="أدخل رقم اللوحة"
        disabled={submitting || readOnly}
      />

      <Select
        id="is_active"
        name="is_active"
        label="حالة المندوب"
        value={values.is_active === false ? "false" : "true"}
        onChange={(event) =>
          updateField("is_active", event.target.value === "true")
        }
        options={activeOptions}
        disabled={submitting || readOnly}
        required
      />
    </div>
  );
}
