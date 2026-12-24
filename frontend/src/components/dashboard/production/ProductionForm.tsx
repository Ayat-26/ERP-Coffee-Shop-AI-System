
"use client";

import { useEffect, useState } from "react";
import {
  Package,
  Layers3,
  Calculator,
  RefreshCw,
} from "lucide-react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

import { useProductionFormData } from "@/hooks/useProductionFormData";

import type { ProductionPreviewPayload } from "@/types/production";

interface ProductionFormProps {
  onPreview: (payload: ProductionPreviewPayload) => Promise<void>;
  loading?: boolean;
}

export default function ProductionForm({
  onPreview,
  loading = false,
}: ProductionFormProps) {
  const {
    products,
    variants,
    loading: productsLoading,
    variantsLoading,
    error,
    variantsError,
    fetchVariants,
    clearVariants,
  } = useProductionFormData();

  const [selectedProductId, setSelectedProductId] =
    useState<number>(0);

  const [variantId, setVariantId] = useState<number>(0);
  const [productionQuantity, setProductionQuantity] =
    useState<string>("");

  // تحميل المتغيرات عند اختيار المنتج.
  function handleProductChange(productId: number) {
    setSelectedProductId(productId);
    setVariantId(0);

    clearVariants();

    if (productId > 0) {
      void fetchVariants(productId);
    }
  }

  // تغيير المتغير.
  function handleVariantChange(id: number) {
    setVariantId(id);
  }

  // تنفيذ معاينة الإنتاج.
  async function handlePreview() {
    if (
      !variantId ||
      !productionQuantity ||
      Number(productionQuantity) <= 0
    ) {
      return;
    }

    await onPreview({
      variant_id: variantId,
      production_quantity: Number(productionQuantity),
    });
  }

  // إعادة ضبط النموذج.
  function handleReset() {
    setSelectedProductId(0);
    setVariantId(0);
    setProductionQuantity("");

    clearVariants();
  }

  const productOptions = products.map((product) => ({
    label: `${product.product_name} (${product.product_code})`,
    value: String(product.product_id),
  }));

  const variantOptions = variants.map((variant) => ({
    label: variant.sku
      ? `${variant.variant_name} (${variant.sku})`
      : variant.variant_name,
    value: String(variant.variant_id),
  }));

  const isValid =
    selectedProductId > 0 &&
    variantId > 0 &&
    Number(productionQuantity) > 0;

  return (
    <div className="space-y-6">
      {/* أخطاء تحميل البيانات */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-light p-3 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {/* اختيار المنتج */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Package size={19} className="text-primary" />

          <div>
            <h3 className="font-semibold text-foreground">
              المنتج المراد إنتاجه
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              اختر المنتج ومتغيره لتحديد الوصفة المستخدمة في الإنتاج.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="production-product"
            name="product_id"
            label="المنتج"
            value={
              selectedProductId
                ? String(selectedProductId)
                : ""
            }
            onChange={(event) =>
              handleProductChange(Number(event.target.value))
            }
            options={productOptions}
            placeholder={
              productsLoading
                ? "جارٍ تحميل المنتجات..."
                : "اختر المنتج"
            }
            disabled={loading || productsLoading}
          />

          <Select
            id="production-variant"
            name="variant_id"
            label="متغير المنتج"
            value={variantId ? String(variantId) : ""}
            onChange={(event) =>
              handleVariantChange(Number(event.target.value))
            }
            options={variantOptions}
            placeholder={
              !selectedProductId
                ? "اختر المنتج أولاً"
                : variantsLoading
                  ? "جارٍ تحميل المتغيرات..."
                  : "اختر متغير المنتج"
            }
            disabled={
              loading ||
              !selectedProductId ||
              variantsLoading
            }
          />
        </div>

        {variantsError && (
          <p className="text-sm text-danger">
            {variantsError}
          </p>
        )}

        {selectedProductId > 0 &&
          !variantsLoading &&
          !variantsError &&
          variants.length === 0 && (
            <p className="rounded-lg bg-warning-light p-3 text-sm text-warning">
              لا توجد متغيرات نشطة لهذا المنتج.
            </p>
          )}
      </section>

      {/* كمية الإنتاج */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Layers3 size={19} className="text-primary" />

          <div>
            <h3 className="font-semibold text-foreground">
              كمية الإنتاج
            </h3>

            <p className="mt-1 text-xs text-text-muted">
              أدخل الكمية المطلوب إنتاجها.
            </p>
          </div>
        </div>

        <div className="max-w-md">
          <Input
            id="production-quantity"
            name="production_quantity"
            label="الكمية المطلوبة"
            type="number"
            min={0.0001}
            max={999999999}
            step="0.0001"
            value={productionQuantity}
            onChange={(event) =>
              setProductionQuantity(event.target.value)
            }
            placeholder="مثال: 20"
            disabled={loading}
            required
          />
        </div>
      </section>

      {/* أزرار النموذج */}
      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button
          type="button"
          onClick={handlePreview}
          disabled={!isValid || loading || productsLoading || variantsLoading}
          loading={loading}
          className="min-w-40"
        >
          <Calculator size={17} />
          معاينة احتياجات الإنتاج
        </Button>

        <Button
          type="button"
          variant="filter"
          onClick={handleReset}
          disabled={loading}
          className="h-10"
        >
          <RefreshCw size={16} />
          إعادة ضبط
        </Button>
      </div>

      <p className="text-xs text-text-muted">
        هذه العملية تعرض احتياجات المواد الخام فقط، ولا تقوم بخصم
        الكميات من المخزون.
      </p>
    </div>
  );
}
