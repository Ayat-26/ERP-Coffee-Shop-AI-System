
"use client";

import { useEffect, useState } from "react";

import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";

import { categoriesService } from "@/services/categories.service";

import type {
  ProductCategory,
  CategoryParent,
  CategoryPayload,
} from "@/types/category";

interface CategoryFormProps {
  category: ProductCategory | null;
  values: CategoryPayload;
  onChange: (values: CategoryPayload) => void;
  submitting?: boolean;
}

export default function CategoryForm({
  category,
  values,
  onChange,
  submitting = false,
}: CategoryFormProps) {
  const [parents, setParents] = useState<CategoryParent[]>([]);
  const [loadingParents, setLoadingParents] = useState(false);
  const [parentsError, setParentsError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadParents() {
      try {
        setLoadingParents(true);
        setParentsError("");

        const result = await categoriesService.getParents();

        if (mounted) {
          setParents(result.data);
        }
      } catch (error) {
        if (mounted) {
          setParentsError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل التصنيفات الرئيسية."
          );
        }
      } finally {
        if (mounted) {
          setLoadingParents(false);
        }
      }
    }

    void loadParents();

    return () => {
      mounted = false;
    };
  }, []);

  const parentOptions = parents
    .filter(
      (parent) => parent.category_id !== category?.category_id
    )
    .map((parent) => ({
      label: parent.category_name,
      value: String(parent.category_id),
    }));

  function updateField<K extends keyof CategoryPayload>(
    key: K,
    value: CategoryPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <div className="space-y-5">
      {/* Category Name */}
      <Input
        id="category_name"
        name="category_name"
        label="اسم التصنيف"
        type="text"
        value={values.category_name}
        onChange={(event) =>
          updateField("category_name", event.target.value)
        }
        placeholder="أدخل اسم التصنيف"
        disabled={submitting}
        required
        maxLength={150}
      />

      {/* Parent Category */}
      <Select
        id="parent_category_id"
        name="parent_category_id"
        label="التصنيف الأب"
        value={
          values.parent_category_id === null
            ? ""
            : String(values.parent_category_id)
        }
        onChange={(event) => {
          const value = event.target.value;

          updateField(
            "parent_category_id",
            value ? Number(value) : null
          );
        }}
        options={parentOptions}
        placeholder={
          loadingParents
            ? "جارٍ تحميل التصنيفات..."
            : "بدون تصنيف أب"
        }
        disabled={submitting || loadingParents}
        hint="اترك الحقل بدون اختيار إذا كان التصنيف رئيسيًا."
        error={parentsError}
      />

      {/* Active Status */}
      <div className="rounded-lg border border-border bg-surface-secondary/50 p-4">
        <Checkbox
          name="is_active"
          label="تصنيف نشط"
          description="يمكن استخدام التصنيف النشط عند إضافة المنتجات."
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
