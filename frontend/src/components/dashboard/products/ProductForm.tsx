
"use client";

import { useEffect, useState } from "react";

import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";

import { productsService } from "@/services/products.service";

import type {
  ProductCategoryOption,
  ProductKind,
  ProductPayload,
} from "@/types/product";

interface ProductFormProps {
  values: ProductPayload;
  onChange: (values: ProductPayload) => void;
  submitting?: boolean;
}

const productKindOptions = [
  { label: "منتج قابل للبيع", value: "SELLABLE" },
  { label: "منتج نصف مصنع", value: "SEMI_FINISHED" },
  { label: "مادة خام", value: "RAW_MATERIAL" },
  { label: "خدمة", value: "SERVICE" },
];

export default function ProductForm({
  values,
  onChange,
  submitting = false,
}: ProductFormProps) {
  const [categories, setCategories] = useState<
    ProductCategoryOption[]
  >([]);

  const [loadingCategories, setLoadingCategories] =
    useState(false);

  const [categoriesError, setCategoriesError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadCategories() {
      try {
        setLoadingCategories(true);
        setCategoriesError("");

        const response = await productsService.getCategories();

        if (mounted) {
          setCategories(response.data);
        }
      } catch (error) {
        if (mounted) {
          setCategoriesError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل تصنيفات المنتجات."
          );
        }
      } finally {
        if (mounted) {
          setLoadingCategories(false);
        }
      }
    }

    void loadCategories();

    return () => {
      mounted = false;
    };
  }, []);

  const categoryOptions = categories.map((category) => ({
    label: category.category_name,
    value: String(category.category_id),
  }));

  function updateField<K extends keyof ProductPayload>(
    key: K,
    value: ProductPayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="product_name"
          name="product_name"
          label="اسم المنتج"
          type="text"
          value={values.product_name}
          onChange={(event) =>
            updateField("product_name", event.target.value)
          }
          placeholder="أدخل اسم المنتج"
          disabled={submitting}
          required
          maxLength={150}
        />

        <Input
          id="product_code"
          name="product_code"
          label="رمز المنتج"
          type="text"
          value={values.product_code}
          onChange={(event) =>
            updateField("product_code", event.target.value)
          }
          placeholder="أدخل رمز المنتج"
          disabled={submitting}
          required
          maxLength={100}
        />
      </div>

      <Select
        id="category_id"
        name="category_id"
        label="تصنيف المنتج"
        value={
          values.category_id === null
            ? ""
            : String(values.category_id)
        }
        onChange={(event) => {
          const value = event.target.value;

          updateField(
            "category_id",
            value ? Number(value) : null
          );
        }}
        options={categoryOptions}
        placeholder={
          loadingCategories
            ? "جارٍ تحميل التصنيفات..."
            : "بدون تصنيف"
        }
        disabled={submitting || loadingCategories}
        error={categoriesError}
      />

      <Select
        id="product_kind"
        name="product_kind"
        label="نوع المنتج"
        value={values.product_kind}
        onChange={(event) =>
          updateField(
            "product_kind",
            event.target.value as ProductKind
          )
        }
        options={productKindOptions}
        disabled={submitting}
      />

      <div>
        <label
          htmlFor="product_description"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          وصف المنتج
        </label>

        <textarea
          id="product_description"
          name="description"
          value={values.description ?? ""}
          onChange={(event) =>
            updateField(
              "description",
              event.target.value || null
            )
          }
          placeholder="أدخل وصفًا مختصرًا للمنتج (اختياري)"
          rows={3}
          disabled={submitting}
          className="
            w-full resize-y rounded-lg border border-border
            bg-surface px-4 py-3 text-sm text-foreground
            outline-none placeholder:text-text-muted
            focus:border-primary focus:ring-2 focus:ring-primary/10
            disabled:cursor-not-allowed disabled:bg-surface-secondary
          "
        />
      </div>

      <div className="rounded-lg border border-border bg-surface-secondary/50 p-4">
        <Checkbox
          name="is_active"
          label="منتج نشط"
          description="يمكن استخدام المنتج النشط في عمليات البيع."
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
