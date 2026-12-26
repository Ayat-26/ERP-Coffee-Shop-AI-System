
"use client";

import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";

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
  currentImageUrl?: string | null;
  submitting?: boolean;
}

const productKindOptions = [
  { label: "منتج قابل للبيع", value: "SELLABLE" },
  { label: "منتج نصف مصنع", value: "SEMI_FINISHED" },
  { label: "مادة خام", value: "RAW_MATERIAL" },
  { label: "خدمة", value: "SERVICE" },
];

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function ProductForm({
  values,
  onChange,
  currentImageUrl = null,
  submitting = false,
}: ProductFormProps) {
  const [categories, setCategories] = useState<
    ProductCategoryOption[]
  >([]);

  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoriesError, setCategoriesError] = useState("");
  const [imageError, setImageError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    currentImageUrl
  );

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

  useEffect(() => {
    if (values.image) {
      const objectUrl = URL.createObjectURL(values.image);
      setPreviewUrl(objectUrl);

      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    }

    setPreviewUrl(currentImageUrl);

    return undefined;
  }, [values.image, currentImageUrl]);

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

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setImageError("");

    if (!file) return;

    if (!allowedImageTypes.includes(file.type)) {
      setImageError("صيغة الصورة غير مدعومة. اختاري JPG أو PNG أو WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
      event.target.value = "";
      return;
    }

    updateField("image", file);
  }

  function removeSelectedImage() {
    updateField("image", null);
    setImageError("");

    const input = document.getElementById(
      "product_image"
    ) as HTMLInputElement | null;

    if (input) {
      input.value = "";
    }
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

      <div className="space-y-3">
        <label
          htmlFor="product_image"
          className="block text-sm font-medium text-foreground"
        >
          صورة المنتج
        </label>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="
            flex h-36 w-36 shrink-0 items-center justify-center
            overflow-hidden rounded-xl border border-border
            bg-surface-secondary
          ">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="معاينة صورة المنتج"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-text-muted">
                <ImagePlus size={30} />
                <span className="text-xs">لا توجد صورة</span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <input
              id="product_image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              disabled={submitting}
              className="
                block w-full text-sm text-text-secondary
                file:me-3 file:rounded-lg file:border-0
                file:bg-primary-light file:px-4 file:py-2
                file:font-medium file:text-primary
                hover:file:bg-primary/10
                disabled:cursor-not-allowed
              "
            />

            <p className="text-xs text-text-muted">
              الصيغ المدعومة: JPG وPNG وWebP. الحد الأقصى 5 ميجابايت.
            </p>

            {values.image && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="max-w-48 truncate text-xs text-text-secondary">
                  {values.image.name}
                </span>

                <button
                  type="button"
                  onClick={removeSelectedImage}
                  disabled={submitting}
                  className="inline-flex items-center gap-1 text-xs font-medium text-danger disabled:opacity-50"
                >
                  <X size={14} />
                  إلغاء الاختيار
                </button>
              </div>
            )}

            {imageError && (
              <p className="text-xs text-danger" role="alert">
                {imageError}
              </p>
            )}
          </div>
        </div>
      </div>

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
