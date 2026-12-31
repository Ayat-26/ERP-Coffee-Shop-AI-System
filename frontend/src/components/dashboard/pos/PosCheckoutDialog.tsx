
"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Receipt, Banknote, Wallet } from "lucide-react";

import type {
  PosCartItem,
  PosOrder,
  PosOrderType,
  PosPaymentResponse,
  PosSession,
} from "@/types/pos";

import { posService } from "@/services/pos.service";
import { reservationService } from "@/services/reservation.service";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";


import type { FormEvent } from "react";

interface PosCheckoutDialogProps {
  open: boolean;
  onClose: () => void;
  session: PosSession;
  items: PosCartItem[];
  orderType: PosOrderType;
  discount: number;
  deliveryFee: number;
  notes: string;
  subtotal: number;
  total: number;
  branchId: number;
  tableId: number | null;
    onSuccess: () => void;
  onViewInvoice: (orderId: number) => void;
  onPrintInvoice: (orderId: number) => void;
}

interface PosCustomerOption {
  customer_id: number;
  customer_no: string;
  full_name: string;
  phone: string | null;
}

const formatMoney = (value: number | string | null | undefined) => {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatNumber = (value: number) => {
  return new Intl.NumberFormat("en-US").format(
    Number.isFinite(value) ? value : 0
  );
};

export default function PosCheckoutDialog({
  open,
  onClose,
  session,
  items,
  orderType,
  tableId,
  discount,
  deliveryFee,
  notes,
   subtotal,
  total,
  branchId,
  onSuccess,
  onViewInvoice,
  onPrintInvoice,
}: PosCheckoutDialogProps) {
  const [amountReceived, setAmountReceived] = useState("");
  const [createdOrder, setCreatedOrder] = useState<PosOrder | null>(null);

  const [paymentResult, setPaymentResult] =
    useState<PosPaymentResponse["data"] | null>(null);

  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusWarning, setStatusWarning] = useState("");

  // بيانات العميل لطلبات التوصيل.
  const [customerSearch, setCustomerSearch] = useState("");
  const [customers, setCustomers] = useState<PosCustomerOption[]>([]);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [selectedCustomer, setSelectedCustomer] =
    useState<PosCustomerOption | null>(null);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customersError, setCustomersError] = useState("");

  // يمنع تنفيذ الطلب أكثر من مرة قبل تحديث حالة React.
  const submittingRef = useRef(false);

  const orderTotal = Number(createdOrder?.total_tx ?? 0);
  const received = Number(amountReceived);

  const changeAmount = paymentResult
    ? Number(paymentResult.change_amount)
    : Math.max(received - orderTotal, 0);

  // إخفاء الباقي عندما يكون الطلب توصيلاً وتوجد رسوم توصيل.
  const hideDeliveryChange =
    orderType === "DELIVERY" && deliveryFee > 0;

  // جلب العملاء النشطين عند فتح الدفع لطلب توصيل.
  useEffect(() => {
    if (!open || orderType !== "DELIVERY" || createdOrder) {
      return;
    }

    let active = true;

    const loadCustomers = async () => {
      setCustomersLoading(true);
      setCustomersError("");

      try {
        const response =
          await reservationService.getCustomers(customerSearch);

        if (active) {
          setCustomers(response.data.items);
        }
      } catch (err) {
        if (active) {
          setCustomersError(
            err instanceof Error
              ? err.message
              : "تعذر تحميل قائمة العملاء."
          );
        }
      } finally {
        if (active) {
          setCustomersLoading(false);
        }
      }
    };

    void loadCustomers();

    return () => {
      active = false;
    };
  }, [open, orderType, customerSearch, createdOrder]);

  const resetDialog = () => {
    setAmountReceived("");
    setCreatedOrder(null);
    setPaymentResult(null);
    setIdempotencyKey("");
    setError("");
    setStatusWarning("");
    setCustomerSearch("");
    setCustomers([]);
    setCustomerId(null);
    setSelectedCustomer(null);
    setCustomersError("");
    setLoading(false);
    submittingRef.current = false;
  };

  const handleClose = () => {
    if (loading || submittingRef.current) return;

    resetDialog();
    onClose();
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");

    if (paymentResult) {
      resetDialog();
      onSuccess();
      return;
    }

    if (!items.length && !createdOrder) {
      setError("السلة فارغة، أضف المنتجات أولاً.");
      return;
    }

    if (!session.session_id || !session.terminal_id) {
      setError("بيانات جلسة نقطة البيع غير مكتملة.");
      return;
    }

    if (!Number.isFinite(branchId) || branchId <= 0) {
      setError("تعذر تحديد الفرع المرتبط بجهاز نقطة البيع.");
      return;
    }

    if (
      orderType === "DELIVERY" &&
      !createdOrder &&
      (!customerId || customerId <= 0)
    ) {
      setError("يرجى اختيار العميل قبل إتمام طلب التوصيل.");
      return;
    }

    if (
      amountReceived.trim() === "" ||
      !Number.isFinite(received) ||
      received <= 0
    ) {
      setError("أدخل مبلغاً نقدياً صحيحاً أكبر من صفر.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      let order = createdOrder;

      // إنشاء الطلب مرة واحدة فقط.
      // إذا فشل الدفع، نحتفظ بالطلب لإعادة المحاولة.
      if (!order) {
        const response = await posService.createOrder({
          branch_id: branchId,
          session_id: session.session_id,
          customer_id:
            orderType === "DELIVERY" ? customerId : null,
          order_type: orderType,
          table_id: orderType === "DINE_IN" ? tableId : null,
          currency_code: "YER",
          exchange_rate_to_base: 1,
          discount_tx: discount,
          delivery_fee_tx:
            orderType === "DELIVERY" ? deliveryFee : 0,
          notes: notes.trim() || undefined,
          items: items.map((item) => ({
            variant_id: item.variant_id,
            quantity: item.quantity,
            unit_price_tx: item.unit_price,
            discount_tx: 0,
          })),
        });

        order = response.data;

        if (!order?.order_id) {
          throw new Error("لم يتم إنشاء الطلب بصورة صحيحة.");
        }

        setCreatedOrder(order);
      }

      const dueAmount = Number(order.total_tx);

      if (!Number.isFinite(dueAmount) || dueAmount <= 0) {
        throw new Error("إجمالي الطلب غير صالح.");
      }

      if (received < dueAmount) {
        throw new Error(
          `المبلغ المستلم أقل من المستحق. المبلغ المطلوب ${formatMoney(
            dueAmount
          )} ر.ي`
        );
      }

      // الاحتفاظ بمفتاح العملية لإعادة المحاولة بنفس المفتاح.
      const key = idempotencyKey || crypto.randomUUID();

      if (!idempotencyKey) {
        setIdempotencyKey(key);
      }

      // تسجيل الدفعة في جدول erp.payments من خلال الخادم.
      const paymentResponse = await posService.payOrder(
        order.order_id,
        {
          amount_received: String(received),
          idempotency_key: key,
        }
      );

      const result = paymentResponse?.data;

      // لا نعرض النجاح دون التأكد من وجود سجل الدفع.
      if (
        !paymentResponse?.success ||
        !result?.payment ||
        !result.payment.payment_id
      ) {
        throw new Error(
          paymentResponse?.message ||
            "لم يتم تأكيد تسجيل الدفعة في النظام."
        );
      }

      // الدفع تم بنجاح وحصلنا على سجل الدفع من قاعدة البيانات.
      setPaymentResult(result);

      // تحديث حالة الطلب عملية مستقلة عن الدفع.
      try {
        await posService.updateOrderStatus(
          order.order_id,
          "CONFIRMED"
        );
      } catch (statusError) {
        setStatusWarning(
          statusError instanceof Error
            ? statusError.message
            : "تم الدفع، لكن تعذر تحديث حالة الطلب."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء إتمام الطلب."
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const productCount = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const customerOptions = [...customers];

  if (
    selectedCustomer &&
    !customerOptions.some(
      (customer) =>
        customer.customer_id === selectedCustomer.customer_id
    )
  ) {
    customerOptions.unshift(selectedCustomer);
  }

  return (
  <FormDialog
  open={open}
  onClose={handleClose}
  onSubmit={handleSubmit}
  title={paymentResult ? "تم تسجيل الدفع" : "إتمام الطلب والدفع"}
  loading={loading}
  disabled={loading}
  submitLabel="تأكيد الدفع"
  cancelLabel="إلغاء"
  loadingLabel="جارٍ تنفيذ العملية..."
  size="md"
  showSubmit={!paymentResult}
  footerActions={
    paymentResult && createdOrder ? (
      <>
        <Button
          type="button"
          variant="filter"
          onClick={() => onViewInvoice(createdOrder.order_id)}
        >
          عرض الفاتورة
        </Button>

        <Button
          type="button"
          variant="primary"
          onClick={() => onPrintInvoice(createdOrder.order_id)}
        >
          طباعة الفاتورة
        </Button>
      </>
    ) : undefined
  }
>
      <div className="space-y-4" dir="rtl">
        {!paymentResult ? (
          <>
            {/* اختيار العميل لطلبات التوصيل */}
            {orderType === "DELIVERY" && (
              <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
                <h3 className="text-sm font-bold text-foreground">
                  بيانات عميل التوصيل
                </h3>

                <Input
                  label="البحث عن العميل"
                  placeholder="ابحث بالاسم أو رقم الهاتف أو رقم العميل"
                  value={customerSearch}
                  onChange={(event) =>
                    setCustomerSearch(event.target.value)
                  }
                  disabled={loading || Boolean(createdOrder)}
                />

                <Select
                  label="العميل"
                  placeholder={
                    customersLoading
                      ? "جارٍ تحميل العملاء..."
                      : "اختر العميل"
                  }
                  value={customerId ?? ""}
                  disabled={
                    loading ||
                    customersLoading ||
                    Boolean(createdOrder)
                  }
                  options={customerOptions.map((customer) => ({
                    label: `${customer.full_name} - ${customer.customer_no}${
                      customer.phone ? ` - ${customer.phone}` : ""
                    }`,
                    value: customer.customer_id,
                  }))}
                  onChange={(event) => {
                    const value = event.target.value;
                    const id = value ? Number(value) : null;

                    setCustomerId(id);
                    setSelectedCustomer(
                      customers.find(
                        (customer) => customer.customer_id === id
                      ) ??
                        customerOptions.find(
                          (customer) => customer.customer_id === id
                        ) ??
                        null
                    );
                  }}
                />

                {customersLoading && (
                  <p className="text-xs text-text-secondary">
                    جارٍ تحميل قائمة العملاء...
                  </p>
                )}

                {customersError && (
                  <p className="text-xs text-danger" role="alert">
                    {customersError}
                  </p>
                )}

                {!customersLoading &&
                  !customersError &&
                  customers.length === 0 && (
                    <p className="text-xs text-text-secondary">
                      لا يوجد عملاء مطابقون للبحث.
                    </p>
                  )}

                {createdOrder && selectedCustomer && (
                  <p className="text-xs text-text-secondary">
                    العميل المحدد: {selectedCustomer.full_name}
                  </p>
                )}
              </div>
            )}

            {/* ملخص الطلب */}
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <Receipt
                  size={18}
                  className="text-accent"
                  aria-hidden="true"
                />

                <h3 className="text-sm font-bold text-foreground">
                  ملخص الطلب
                </h3>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-sm text-text-secondary">
                  عدد المنتجات
                </span>

                <span
                  dir="rtl"
                  className="font-semibold tabular-nums text-foreground"
                >
                  {formatNumber(productCount)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-text-secondary">
                  المجموع الفرعي
                </span>

                <span
                  dir="rtl"
                  className="text-sm font-medium tabular-nums text-foreground"
                >
                  {formatMoney(subtotal)} ر.ي
                </span>
              </div>

              {discount > 0 && (
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm text-text-secondary">
                    الخصم
                  </span>

                  <span
                    dir="rtl"
                    className="text-sm font-medium tabular-nums text-danger"
                  >
                    - {formatMoney(discount)} ر.ي
                  </span>
                </div>
              )}

              {orderType === "DELIVERY" && deliveryFee > 0 && (
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm text-text-secondary">
                    رسوم التوصيل
                  </span>

                  <span
                    dir="rtl"
                    className="text-sm font-medium tabular-nums text-foreground"
                  >
                    {formatMoney(deliveryFee)} ر.ي
                  </span>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
                <span className="font-bold text-foreground">
                  الإجمالي التقديري
                </span>

                <span
                  dir="rtl"
                  className="text-lg font-bold tabular-nums text-accent"
                >
                  {formatMoney(total)} ر.ي
                </span>
              </div>

              {createdOrder && (
                <div className="mt-4 rounded-xl border border-info/20 bg-info/5 p-3">
                  <div className="flex items-center gap-2">
                    <Receipt
                      size={16}
                      className="text-info"
                      aria-hidden="true"
                    />

                    <p className="text-xs font-semibold text-info">
                      الطلب المعتمد من الخادم
                    </p>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs text-text-secondary">
                      رقم الطلب
                    </p>

                    <p
                      dir="rtl"
                      className="mt-1 text-sm font-bold text-foreground"
                    >
                      {createdOrder.order_no}
                    </p>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs text-text-secondary">
                      الإجمالي بعد احتساب الضرائب
                    </p>

                    <p
                      dir="rtl"
                      className="mt-1 text-lg font-bold tabular-nums text-accent"
                    >
                      {formatMoney(createdOrder.total_tx)} ر.ي
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* المبلغ النقدي المستلم */}
            <div>
              <label
                htmlFor="pos-amount-received"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground"
              >
                <Banknote
                  size={17}
                  className="text-accent"
                  aria-hidden="true"
                />

                المبلغ النقدي المستلم من العميل
              </label>

              <div className="relative">
                <input
                  id="pos-amount-received"
                  type="number"
                  min="0"
                  step="0.01"
                  dir="rtl"
                  lang="en"
                  inputMode="decimal"
                  value={amountReceived}
                  onChange={(event) =>
                    setAmountReceived(event.target.value)
                  }
                  placeholder="0.00"
                  disabled={loading}
                  className="
                    h-12
                    w-full
                    rounded-lg
                    border
                    border-border
                    bg-surface
                    px-3
                    text-left
                    text-lg
                    font-bold
                    tabular-nums
                    text-foreground
                    outline-none
                    transition
                    placeholder:text-text-muted
                    focus:border-accent
                    focus:ring-2
                    focus:ring-accent-light
                    disabled:cursor-not-allowed
                    disabled:bg-surface-secondary
                  "
                />
              </div>
            </div>

            {/* حساب الباقي */}
            {createdOrder && !hideDeliveryChange && (
              <div className="rounded-xl border border-border bg-surface-secondary p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-text-secondary">
                    المبلغ المستحق
                  </span>

                  <span
                    dir="rtl"
                    className="font-semibold tabular-nums text-foreground"
                  >
                    {formatMoney(orderTotal)} ر.ي
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                  <span className="text-text-secondary">
                    الباقي للعميل
                  </span>

                  <span
                    dir="rtl"
                    className="font-bold tabular-nums text-success"
                  >
                    {formatMoney(changeAmount)} ر.ي
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-danger/20 bg-danger/5 p-3 text-sm text-danger"
              >
                {error}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            {/* نجاح الدفع */}
            <div
              className="rounded-xl border border-success/20 bg-success/5 p-5 text-center"
              role="status"
              aria-live="polite"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
                <CheckCircle2 size={32} strokeWidth={1.8} />
              </div>

              <h3 className="mt-3 font-bold text-success">
                تمت عملية الدفع بنجاح
              </h3>

              <p className="mt-2 text-sm text-text-secondary">
                تم تسجيل الدفعة في سجل المدفوعات.
              </p>

              <p className="mt-2 text-sm text-text-secondary">
                رقم الطلب
              </p>

              <p
                dir="rtl"
                className="mt-1 font-bold text-foreground"
              >
                {createdOrder?.order_no}
              </p>

              <p className="mt-2 text-xs text-text-secondary">
                رقم عملية الدفع: {paymentResult.payment.payment_id}
              </p>
            </div>

            {/* تفاصيل الدفع */}
            <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <Wallet
                  size={18}
                  className="text-accent"
                  aria-hidden="true"
                />

                <h3 className="text-sm font-bold text-foreground">
                  تفاصيل عملية الدفع
                </h3>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  المبلغ المستلم
                </span>

                <span
                  dir="rtl"
                  className="font-semibold tabular-nums text-foreground"
                >
                  {formatMoney(paymentResult.received_amount)} ر.ي
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  قيمة الطلب المدفوعة
                </span>

                <span
                  dir="rtl"
                  className="font-semibold tabular-nums text-foreground"
                >
                  {formatMoney(paymentResult.payment_amount)} ر.ي
                </span>
              </div>

              {!hideDeliveryChange && (
                <div className="flex justify-between gap-3 border-t border-border pt-4">
                  <span className="font-bold text-foreground">
                    الباقي للعميل
                  </span>

                  <span
                    dir="rtl"
                    className="text-lg font-bold tabular-nums text-success"
                  >
                    {formatMoney(paymentResult.change_amount)} ر.ي
                  </span>
                </div>
              )}
            </div>

           

            {paymentResult.duplicate && (
              <div
                role="status"
                className="rounded-lg border border-info/20 bg-info/5 p-3 text-sm text-info"
              >
                هذه العملية مسجلة مسبقاً، وتم استرجاع سجل الدفع الموجود دون إنشاء دفعة جديدة.
              </div>
            )}
          </div>
        )}
      </div>
    </FormDialog>
  );
}
