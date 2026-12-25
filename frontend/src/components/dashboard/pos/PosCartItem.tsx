
"use client";

import type { PosCartItem as CartItemType } from "@/types/pos";

interface PosCartItemProps {
  item: CartItemType;
  onIncrement: (variantId: number) => void;
  onDecrement: (variantId: number) => void;
  onRemove: (variantId: number) => void;
}

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const formatQuantity = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);

export default function PosCartItem({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: PosCartItemProps) {
  return (
    <article className="rounded-xl border border-border bg-surface-secondary p-3 transition-colors hover:border-accent/40">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-foreground">
            {item.product_name}
          </h3>

          <p className="mt-1 text-xs text-text-secondary">
            {item.variant_name}
          </p>

          <p
            dir="ltr"
            className="mt-2 text-left text-xs tabular-nums text-text-secondary"
          >
            {formatMoney(item.unit_price)} ر.ي ×{" "}
            {formatQuantity(item.quantity)}
          </p>
        </div>

        <div className="shrink-0 text-left">
          <p
            dir="ltr"
            className="text-sm font-bold tabular-nums text-accent"
          >
            {formatMoney(item.unit_price * item.quantity)} ر.ي
          </p>

          <button
            type="button"
            onClick={() => onRemove(item.variant_id)}
            className="mt-2 text-xs font-medium text-danger transition-colors hover:opacity-75"
            aria-label={`حذف ${item.product_name} من السلة`}
          >
            حذف
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-text-secondary">
          الكمية
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onDecrement(item.variant_id)}
            disabled={item.quantity <= 1}
            aria-label="تقليل الكمية"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-base font-semibold text-foreground transition-colors hover:border-accent hover:bg-primary-light hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            −
          </button>

          <span
            dir="ltr"
            className="min-w-6 text-center text-sm font-semibold tabular-nums text-foreground"
          >
            {formatQuantity(item.quantity)}
          </span>

          <button
            type="button"
            onClick={() => onIncrement(item.variant_id)}
            aria-label="زيادة الكمية"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-base font-semibold text-foreground transition-colors hover:border-accent hover:bg-primary-light hover:text-primary"
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}
