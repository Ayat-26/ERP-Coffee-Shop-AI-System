
"use client";

import { ShoppingCart, X } from "lucide-react";

import { usePosCart } from "@/hooks/usePosCart";
import { usePosSession } from "@/hooks/usePosSession";

import PosCart from "@/components/dashboard/pos/PosCart";
import PosProductCatalog from "@/components/dashboard/pos/PosProductCatalog";
import PosSessionHeader from "@/components/dashboard/pos/PosSessionHeader";
import PosSessionSetup from "@/components/dashboard/pos/PosSessionSetup";
import PosCheckoutDialog from "@/components/dashboard/pos/PosCheckoutDialog";
import PosCloseSessionDialog from "@/components/dashboard/pos/PosCloseSessionDialog";

import LoadingState from "@/components/dashboard/shared/LoadingState";
import PageHeader from "@/components/dashboard/shared/PageHeader";
import { useEffect, useMemo, useState } from "react";

import { cafeTablesService } from "@/services/cafe-tables.service";
import type { CafeTable } from "@/types/cafe-table";

import InvoiceDialog from "@/components/dashboard/invoices/InvoiceDialog";
import { invoicesService } from "@/services/invoices.service";
import type { Invoice } from "@/types/invoice";

export default function PosWorkspace() {
  const {
    terminals,
    currentSession,
    loading: sessionLoading,
    error: sessionError,
    submitting: sessionSubmitting,
    openSession,
    closeSession,
  } = usePosSession();

  const {
    items,
    orderType,
    discount,
    deliveryFee,
    notes,
    subtotal,
    total,
    itemCount,
    addItem,
    increment,
    decrement,
    removeItem,
    clearCart,
    setOrderType,
    setDiscount,
    setDeliveryFee,
    setNotes,
    tableId,
    setTableId,
  } = usePosCart();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [closeSessionOpen, setCloseSessionOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
const [invoiceLoading, setInvoiceLoading] = useState(false);
const [invoiceError, setInvoiceError] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const hasItems = items.length > 0;
  const hasSession = Boolean(currentSession);

  const activeTerminal = useMemo(
    () =>
      terminals.find(
        (terminal) =>
          terminal.terminal_id === currentSession?.terminal_id
      ) ?? currentSession?.terminal,
    [terminals, currentSession]
  );

  const branchId =
  currentSession?.terminal?.branch_id ??
  activeTerminal?.branch_id ??
  0;

const [availableTables, setAvailableTables] = useState<CafeTable[]>([]);
const [tablesLoading, setTablesLoading] = useState(false);
const [tablesError, setTablesError] = useState<string | null>(null);

useEffect(() => {
  if (!hasSession || !branchId) {
    setAvailableTables([]);
    setTableId(null);
    return;
  }

  let cancelled = false;

  const loadTables = async () => {
    setTablesLoading(true);
    setTablesError(null);

    try {
      const response = await cafeTablesService.getAll({
        search: "",
        branch_id: String(branchId),
        status: "AVAILABLE",
        page: 1,
        per_page: 100,
      });

      if (!cancelled) {
        setAvailableTables(response.data.items);
      }
    } catch {
      if (!cancelled) {
        setAvailableTables([]);
        setTablesError("تعذر تحميل الطاولات المتاحة.");
      }
    } finally {
      if (!cancelled) {
        setTablesLoading(false);
      }
    }
  };

  setTableId(null);
  loadTables();

  return () => {
    cancelled = true;
  };
}, [hasSession, branchId, setTableId]);

  const formatMoney = (value: number) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(value) ? value : 0);

  const handleAddItem = (
    product: Parameters<typeof addItem>[0],
    variant: Parameters<typeof addItem>[1]
  ) => {
    addItem(product, variant);
    setNotification(null);
  };

  const handleCheckoutSuccess = () => {
    clearCart();
    setCartOpen(false);
    setCheckoutOpen(false);
  };

  const handleViewInvoice = async (orderId: number) => {
  setInvoiceLoading(true);
  setInvoiceError(null);

  try {
    const response = await invoicesService.getByOrderId(orderId);

    setSelectedInvoice(response.data);
    setInvoiceOpen(true);
    handleCheckoutSuccess();
  } catch (error) {
    setInvoiceError(
      error instanceof Error
        ? error.message
        : "تعذر جلب الفاتورة."
    );
  } finally {
    setInvoiceLoading(false);
  }
};



const handlePrintInvoice = async (orderId: number) => {
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    setInvoiceError(
      "تعذر فتح نافذة الطباعة. يرجى السماح بالنوافذ المنبثقة."
    );
    return;
  }

  try {
    const response = await invoicesService.getByOrderId(orderId);
    const pdf = await invoicesService.getPdf(response.data.invoice_id);
    const pdfUrl = URL.createObjectURL(pdf);

    printWindow.document.open();
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
        <head>
          <meta charset="UTF-8" />
          <title>طباعة الفاتورة</title>
          <style>
            html, body {
              margin: 0;
              width: 100%;
              height: 100%;
              overflow: hidden;
            }
            iframe {
              width: 100%;
              height: 100%;
              border: 0;
            }
          </style>
        </head>
        <body>
          <iframe id="invoice-pdf" src="${pdfUrl}"></iframe>
          <script>
            const frame = document.getElementById("invoice-pdf");
            frame.onload = () => {
              setTimeout(() => {
                frame.contentWindow.focus();
                frame.contentWindow.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();

    handleCheckoutSuccess();
  } catch (error) {
    printWindow.close();

    setInvoiceError(
      error instanceof Error
        ? error.message
        : "تعذرت طباعة الفاتورة."
    );
  }
};


  const handleCloseSession = async (closingCash: number) => {
    await closeSession(closingCash);
    setCloseSessionOpen(false);
    setCartOpen(false);
    clearCart();
  };

  if (sessionLoading) {
    return (
      <div className="py-12">
        <LoadingState />
      </div>
    );
  }

  if (sessionError) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-danger/20 bg-surface p-5 text-right"
      >
        <p className="font-semibold text-danger">
          تعذر تحميل بيانات نقطة البيع
        </p>
        <p className="mt-2 text-sm text-text-secondary">
          {sessionError}
        </p>
      </div>
    );
  }

if (!hasSession) {
  return (
    <div
      dir="rtl"
      className="flex min-h-[calc(100dvh-72px)] items-center justify-center px-4 py-8"
    >
      <PosSessionSetup
        terminals={terminals}
        loading={sessionSubmitting}
        onSubmit={(terminalId, openingCash) =>
          openSession({
            terminal_id: terminalId,
            opening_cash: openingCash,
          })
        }
      />
    </div>
  );
}

  return (
    <div className="min-w-0 space-y-5 pb-24 xl:pb-0" dir="rtl">
    <PosSessionHeader
  session={currentSession!}
  terminal={activeTerminal}
  onClose={() => setCloseSessionOpen(true)}
/>

      {notification && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-success/20 bg-surface px-4 py-3 text-sm text-success"
        >
          <span>{notification}</span>

          <button
            type="button"
            onClick={() => setNotification(null)}
            className="shrink-0 font-semibold"
            aria-label="إغلاق التنبيه"
          >
            ×
          </button>
        </div>
      )}

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1fr)_390px]">
        <section className="min-w-0">
         <PosProductCatalog
  branchId={
    currentSession!.terminal?.branch_id ??
    activeTerminal?.branch_id ??
    0
  }
  onAddItem={handleAddItem}
/>
        </section>

        {/* نفس مكوّن السلة للكمبيوتر والهاتف والتابلت */}
        <aside
          className={
            cartOpen
              ? "fixed inset-x-0 bottom-0 z-[60] max-h-[88dvh] overflow-y-auto rounded-t-2xl border border-border bg-surface p-3 shadow-2xl xl:sticky xl:top-24 xl:z-auto xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto xl:rounded-2xl xl:p-0 xl:shadow-sm"
              : "hidden xl:sticky xl:top-24 xl:block"
          }
        >
          <div className="mb-3 flex items-center justify-between px-1 xl:hidden">
            <h2 className="text-base font-bold text-foreground">
              تفاصيل السلة
            </h2>

            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-secondary text-foreground transition hover:bg-primary-light hover:text-primary"
              aria-label="إغلاق السلة"
            >
              <X size={18} />
            </button>
          </div>

         <PosCart
  items={items}
  orderType={orderType}
  tableId={tableId}
  tables={availableTables}
  tablesLoading={tablesLoading}
  tablesError={tablesError}
  onTableChange={setTableId}
  discount={discount}
  deliveryFee={deliveryFee}
  notes={notes}
  subtotal={subtotal}
  total={total}
  itemCount={itemCount}
  onIncrement={increment}
  onDecrement={decrement}
  onRemove={removeItem}
  onOrderTypeChange={setOrderType}
  onDiscountChange={setDiscount}
  onDeliveryFeeChange={setDeliveryFee}
  onNotesChange={setNotes}
  onClear={clearCart}
  onCheckout={() => {
    setCartOpen(false);
    setCheckoutOpen(true);
  }}
/>
        </aside>
      </div>

      {/* خلفية لوحة السلة على الهاتف والتابلت */}
      {cartOpen && (
        <button
          type="button"
          aria-label="إغلاق السلة"
          onClick={() => setCartOpen(false)}
          className="fixed inset-0 z-50 bg-black/40 xl:hidden"
        />
      )}

   {/* شريط السلة الثابت للهاتف والتابلت */}
{hasItems && !cartOpen && (
  <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 p-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md xl:hidden">
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl bg-primary px-4 py-3 text-white transition hover:bg-primary-dark active:scale-[0.99]"
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
          <ShoppingCart size={19} className="text-white" />

          <span
            dir="rtl"
            className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-primary"
          >
            {itemCount}
          </span>
        </span>

        <span className="min-w-0 text-right text-white">
          <span className="block text-sm font-bold text-white">
            عرض سلة الطلب
          </span>
          <span className="mt-0.5 block text-xs text-white/75">
            {itemCount} قطعة
          </span>
        </span>
      </span>

      <span
        dir="rtl"
        className="shrink-0 text-sm font-bold tabular-nums text-white"
      >
        {formatMoney(total)} ر.ي
      </span>
    </button>
  </div>
)}

    <PosCheckoutDialog
  open={checkoutOpen}
  onClose={() => setCheckoutOpen(false)}
  session={currentSession!}
  branchId={
    activeTerminal?.branch_id ??
    currentSession!.terminal?.branch_id ??
    0
  }
  tableId={tableId}
  items={items}
  orderType={orderType}
  discount={discount}
  deliveryFee={deliveryFee}
  notes={notes}
  subtotal={subtotal}
  total={total}
  onSuccess={handleCheckoutSuccess}
  onViewInvoice={handleViewInvoice}
  onPrintInvoice={handlePrintInvoice}
/>

      <PosCloseSessionDialog
        open={closeSessionOpen}
        onClose={() => setCloseSessionOpen(false)}
        loading={sessionSubmitting}
        onSubmit={handleCloseSession}
      />

      <InvoiceDialog
  open={invoiceOpen}
  invoice={selectedInvoice}
  loading={invoiceLoading}
  error={invoiceError}
  onClose={() => {
    setInvoiceOpen(false);
    setSelectedInvoice(null);
    setInvoiceError(null);
  }}
/>
    </div>
  );
}
