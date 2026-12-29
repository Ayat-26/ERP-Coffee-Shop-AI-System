
"use client";

import type {
  PosCartItem as CartItemType,
  PosOrderType,
} from "@/types/pos";
import type { CafeTable } from "@/types/cafe-table";

import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import EmptyState from "@/components/dashboard/shared/EmptyState";

import PosCartItem from "@/components/dashboard/pos/PosCartItem";
import PosOrderSummary from "@/components/dashboard/pos/PosOrderSummary";

interface PosCartProps {
  items: CartItemType[];
  orderType: PosOrderType;
  tableId: number | null;
  tables: CafeTable[];
  tablesLoading: boolean;
  tablesError: string | null;
  discount: number;
  deliveryFee: number;
  notes: string;
  subtotal: number;
  total: number;
  itemCount: number;
  onTableChange: (value: number | null) => void;
  onIncrement: (variantId: number) => void;
  onDecrement: (variantId: number) => void;
  onRemove: (variantId: number) => void;
  onOrderTypeChange: (value: PosOrderType) => void;
  onDiscountChange: (value: number) => void;
  onDeliveryFeeChange: (value: number) => void;
  onNotesChange: (value: string) => void;
  onClear: () => void;
  onCheckout: () => void;
}

const orderTypeOptions = [
  { label: "سفري", value: "TAKEAWAY" },
  { label: "داخل المطعم", value: "DINE_IN" },
  { label: "توصيل", value: "DELIVERY" },
];

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);

export default function PosCart({
  items,
  orderType,
  tableId,
  tables,
  tablesLoading,
  tablesError,
  discount,
  deliveryFee,
  notes,
  subtotal,
  total,
  itemCount,
  onTableChange,
  onIncrement,
  onDecrement,
  onRemove,
  onOrderTypeChange,
  onDiscountChange,
  onDeliveryFeeChange,
  onNotesChange,
  onClear,
  onCheckout,
}: PosCartProps) {
  const hasItems = items.length > 0;
  const requiresTable = orderType === "DINE_IN";
  const selectedTableExists = tables.some(
    (table) => table.table_id === tableId
  );

  const handleDiscountChange = (value: string) => {
    const amount = Number(value);

    if (!Number.isFinite(amount)) {
      onDiscountChange(0);
      return;
    }

    onDiscountChange(Math.min(Math.max(amount, 0), subtotal));
  };

  const handleDeliveryFeeChange = (value: string) => {
    const amount = Number(value);

    onDeliveryFeeChange(
      Number.isFinite(amount) ? Math.max(amount, 0) : 0
    );
  };

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border p-4">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-foreground">
            سلة الطلب
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            {formatNumber(itemCount)} قطعة في الطلب
          </p>
        </div>

        {hasItems && (
          <Button
            type="button"
            variant="danger"
            onClick={onClear}
            className="shrink-0 text-xs"
          >
            تفريغ السلة
          </Button>
        )}
      </div>

      <div className="space-y-4 p-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-foreground">
            نوع الطلب
          </label>

          <Select
            options={orderTypeOptions}
            value={orderType}
            onChange={(event) =>
              onOrderTypeChange(event.target.value as PosOrderType)
            }
          />
        </div>

        {requiresTable && (
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              اختر طاولة <span className="text-danger">*</span>
            </label>

            <Select
              options={[
                ...tables.map((table) => ({
                  label: `${table.table_code} - ${formatNumber(table.capacity)} مقاعد`,
                  value: String(table.table_id),
                })),
              ]}
              value={selectedTableExists ? String(tableId) : ""}
              onChange={(event) =>
                onTableChange(
                  event.target.value
                    ? Number(event.target.value)
                    : null
                )
              }
              disabled={tablesLoading || tables.length === 0}
            />

            {tablesLoading && (
              <p className="mt-2 text-xs text-text-secondary">
                جارٍ تحميل الطاولات...
              </p>
            )}

            {tablesError && (
              <p className="mt-2 text-xs text-danger">
                {tablesError}
              </p>
            )}

            {!tablesLoading && !tablesError && tables.length === 0 && (
              <p className="mt-2 text-xs text-danger">
                لا توجد طاولات متاحة في هذا الفرع.
              </p>
            )}

            {!tablesLoading && tableId !== null && !selectedTableExists && (
              <p className="mt-2 text-xs text-danger">
                الطاولة المختارة لم تعد متاحة، يرجى اختيار طاولة أخرى.
              </p>
            )}
          </div>
        )}

        {!hasItems ? (
          <div className="py-5">
            <EmptyState
              title="السلة فارغة"
              description="اختر المنتجات من الكتالوج لإضافتها إلى الطلب."
            />
          </div>
        ) : (
          <div className="max-h-[380px] space-y-3 overflow-y-auto">
            {items.map((item) => (
              <PosCartItem
                key={item.variant_id}
                item={item}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                onRemove={onRemove}
              />
            ))}
          </div>
        )}

        <div className="space-y-3 border-t border-border pt-4">
          <div>
            <label
              htmlFor="pos-discount"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              الخصم
            </label>

            <input
              id="pos-discount"
              type="number"
              lang="en"
              dir="rtl"
              min="0"
              max={subtotal}
              step="0.01"
              value={discount}
              onChange={(event) =>
                handleDiscountChange(event.target.value)
              }
              disabled={!hasItems}
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-left text-sm text-foreground outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent-light disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:text-text-muted"
            />
          </div>

          {orderType === "DELIVERY" && (
            <div>
              <label
                htmlFor="pos-delivery-fee"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                رسوم التوصيل
              </label>

              <input
                id="pos-delivery-fee"
                type="number"
                lang="en"
                dir="rtl"
                min="0"
                step="0.01"
                value={deliveryFee}
                onChange={(event) =>
                  handleDeliveryFeeChange(event.target.value)
                }
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-left text-sm text-foreground outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent-light"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="pos-order-notes"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              ملاحظات الطلب
            </label>

            <textarea
              id="pos-order-notes"
              rows={2}
              value={notes}
              onChange={(event) => onNotesChange(event.target.value)}
              placeholder="ملاحظات إضافية..."
              className="w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent-light"
            />
          </div>
        </div>

        <PosOrderSummary
          subtotal={subtotal}
          discount={discount}
          deliveryFee={orderType === "DELIVERY" ? deliveryFee : 0}
          total={total}
          itemCount={itemCount}
        />

        <Button
          type="button"
          variant="primary"
          disabled={
            !hasItems ||
            total <= 0 ||
            (requiresTable &&
              (tablesLoading || !selectedTableExists || Boolean(tablesError)))
          }
          onClick={onCheckout}
          className="w-full"
        >
          إتمام الطلب
        </Button>
      </div>
    </section>
  );
}
