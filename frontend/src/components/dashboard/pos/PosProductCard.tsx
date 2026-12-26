
"use client";

import { useEffect, useMemo, useState } from "react";
import { Coffee, Plus } from "lucide-react";

import type { PosProduct, PosVariant } from "@/types/pos";

import Button from "@/components/ui/Button";

interface PosProductCardProps {
  product: PosProduct;
  onAddItem: (product: PosProduct, variant: PosVariant) => void;
}

const formatPrice = (value: number | string | null) => {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
};

export default function PosProductCard({
  product,
  onAddItem,
}: PosProductCardProps) {
  const availableVariants = useMemo(
    () =>
      (product.variants ?? []).filter(
        (variant) =>
          variant.is_active &&
          variant.unit_price !== null &&
          Number.isFinite(Number(variant.unit_price))
      ),
    [product.variants]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    availableVariants[0]?.variant_id ?? null
  );

  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (
      !availableVariants.some(
        (variant) => variant.variant_id === selectedVariantId
      )
    ) {
      setSelectedVariantId(availableVariants[0]?.variant_id ?? null);
    }
  }, [availableVariants, selectedVariantId]);

  useEffect(() => {
    setImageError(false);
  }, [product.image_url]);

  const selectedVariant = availableVariants.find(
    (variant) => variant.variant_id === selectedVariantId
  );

  const handleAdd = () => {
    if (!selectedVariant) return;
    onAddItem(product, selectedVariant);
  };

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-colors hover:border-accent">

      {/* صورة المنتج */}
      <div className="relative h-32 w-full overflow-hidden bg-surface-secondary sm:h-36">
        {product.image_url && !imageError ? (
          <img
            src={product.image_url}
            alt={product.product_name}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-text-muted">
            <Coffee size={38} strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3">

        {/* اسم المنتج ورمزه */}
        <div className="min-w-0">
          <h3 className="line-clamp-2 min-h-9 text-xs font-bold leading-5 text-foreground sm:text-sm">
            {product.product_name}
          </h3>

          <p className="mt-1 truncate text-[10px] text-text-muted sm:text-xs">
            رمز المنتج:{" "}
            <span dir="ltr" className="inline-block tabular-nums">
              {product.product_code || "—"}
            </span>
          </p>
        </div>

        {/* التصنيف */}
        {product.category?.category_name && (
          <div className="mt-2">
            <span className="inline-block max-w-full truncate rounded-md bg-surface-secondary px-2 py-1 text-[10px] text-text-secondary sm:text-xs">
              {product.category.category_name}
            </span>
          </div>
        )}

        {/* اختيار الحجم أو النوع */}
        <div className="mt-3 min-w-0">
          {availableVariants.length > 1 ? (
            <>
              <label
                htmlFor={`variant-${product.product_id}`}
                className="mb-1.5 block text-[10px] font-medium text-text-secondary sm:text-xs"
              >
                النوع أو الحجم
              </label>

              <select
                id={`variant-${product.product_id}`}
                value={selectedVariantId ?? ""}
                onChange={(event) =>
                  setSelectedVariantId(
                    event.target.value
                      ? Number(event.target.value)
                      : null
                  )
                }
                className="h-9 w-full min-w-0 rounded-lg border border-border bg-surface px-2 text-xs text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent-light"
              >
                {availableVariants.map((variant) => (
                  <option
                    key={variant.variant_id}
                    value={variant.variant_id}
                  >
                    {variant.variant_name}
                  </option>
                ))}
              </select>
            </>
          ) : selectedVariant ? (
            <p className="truncate text-[10px] text-text-secondary sm:text-xs">
              {selectedVariant.variant_name}
            </p>
          ) : (
            <p className="text-[10px] text-text-muted sm:text-xs">
              لا توجد خيارات متاحة
            </p>
          )}
        </div>

        {/* السعر وزر الإضافة */}
        <div className="mt-auto mt-3 flex items-end justify-between gap-2 border-t border-border pt-3">
          <div className="min-w-0">
            <p className="text-[10px] text-text-secondary sm:text-xs">
              السعر
            </p>

            {selectedVariant ? (
              <p
                dir="ltr"
                className="mt-1 truncate text-left text-xs font-bold tabular-nums text-accent sm:text-sm"
              >
                {formatPrice(selectedVariant.unit_price)} ر.ي
              </p>
            ) : (
              <p className="mt-1 text-[10px] font-medium text-warning sm:text-xs">
                غير متاح
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="add"
            disabled={!selectedVariant}
            onClick={handleAdd}
            title={`إضافة ${product.product_name} إلى السلة`}
            aria-label={`إضافة ${product.product_name} إلى السلة`}
            className="!h-9 !w-9 !rounded-lg !p-0 sm:!h-10 sm:!w-10"
          >
            <Plus size={19} strokeWidth={2.2} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}
