
"use client";

interface PosOrderSummaryProps {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  itemCount: number;
}

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const formatQuantity = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);

export default function PosOrderSummary({
  subtotal,
  discount,
  deliveryFee,
  total,
  itemCount,
}: PosOrderSummaryProps) {
  return (
    <section
      className="space-y-3 rounded-xl border border-border bg-surface p-4"
      aria-label="ملخص الطلب"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-text-secondary">
          عدد القطع
        </span>

        <span
          dir="ltr"
          className="text-sm font-semibold tabular-nums text-foreground"
        >
          {formatQuantity(itemCount)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-text-secondary">
          المجموع الفرعي
        </span>

        <span
          dir="ltr"
          className="text-sm font-medium tabular-nums text-foreground"
        >
          {formatMoney(subtotal)} ر.ي
        </span>
      </div>

      {discount > 0 && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-text-secondary">
            الخصم
          </span>

          <span
            dir="ltr"
            className="text-sm font-medium tabular-nums text-danger"
          >
            - {formatMoney(discount)} ر.ي
          </span>
        </div>
      )}

      {deliveryFee > 0 && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-text-secondary">
            رسوم التوصيل
          </span>

          <span
            dir="ltr"
            className="text-sm font-medium tabular-nums text-foreground"
          >
            {formatMoney(deliveryFee)} ر.ي
          </span>
        </div>
      )}

      <div className="border-t border-dashed border-border pt-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-base font-bold text-foreground">
            الإجمالي قبل الضريبة
          </span>

          <span
            dir="ltr"
            className="text-lg font-bold tabular-nums text-accent"
          >
            {formatMoney(total)} ر.ي
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-text-secondary">
          قد تُضاف الضرائب المطبقة عند إنشاء الطلب، ويُعتمد الإجمالي
          النهائي الوارد من الخادم.
        </p>
      </div>
    </section>
  );
}
