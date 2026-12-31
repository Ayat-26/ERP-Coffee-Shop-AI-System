
"use client";

import { useState } from "react";

import {
  Hash,
  Store,
  UserRound,
  CalendarDays,
  ShoppingBag,
  Receipt,
  Calculator,
  Printer,
  Download,
} from "lucide-react";

import { invoicesService } from "@/services/invoices.service";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import LoadingState from "@/components/dashboard/shared/LoadingState";
import Button from "@/components/ui/Button";

import type { Invoice, InvoiceStatus } from "@/types/invoice";

interface InvoiceDialogProps {
  open: boolean;
  invoice: Invoice | null;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
}

function getStatusLabel(status: InvoiceStatus) {
  const labels: Record<InvoiceStatus, string> = {
    DRAFT: "مسودة",
    ISSUED: "صادرة",
    PAID: "مدفوعة",
    PART_PAID: "مدفوعة جزئياً",
    VOID: "ملغاة",
    REFUNDED: "مستردة",
  };

  return labels[status];
}

function getStatusVariant(
  status: InvoiceStatus
): "success" | "danger" | "warning" | "info" | "neutral" {
  const variants: Record<
    InvoiceStatus,
    "success" | "danger" | "warning" | "info" | "neutral"
  > = {
    DRAFT: "neutral",
    ISSUED: "info",
    PAID: "success",
    PART_PAID: "warning",
    VOID: "danger",
    REFUNDED: "neutral",
  };

  return variants[status];
}

function toEnglishDigits(value: number | string): string {
  return String(value).replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

    const arabicIndex = arabicDigits.indexOf(digit);

    if (arabicIndex !== -1) return String(arabicIndex);

    const persianIndex = persianDigits.indexOf(digit);

    if (persianIndex !== -1) return String(persianIndex);

    return digit;
  });
}

function formatAmount(
  amount: number | string,
  currency: string
) {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "—";

  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${currency}`;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB-u-nu-latn", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-border p-3">
      <div className="mb-2 flex items-center gap-2 text-text-muted">
        {icon}
        <span className="text-xs">{label}</span>
      </div>

      <div className="break-words text-sm font-semibold text-foreground">
        {value}
      </div>
    </div>
  );
}

export default function InvoiceDialog({
  open,
  invoice,
  loading = false,
  error = null,
  onClose,
}: InvoiceDialogProps) {
  const currency =
    invoice?.currency?.symbol ??
    invoice?.currency_code ??
    "";

  const items = invoice?.items ?? [];

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  async function handlePdfAction(action: "download" | "print") {
    if (!invoice || pdfLoading) return;

    setPdfLoading(true);
    setPdfError(null);

    let objectUrl: string | null = null;
    let printWindow: Window | null = null;

    try {
      if (action === "print") {
        printWindow = window.open("", "_blank");

        if (!printWindow) {
          throw new Error(
            "تعذر فتح نافذة الطباعة. يرجى السماح بالنوافذ المنبثقة."
          );
        }

        printWindow.document.write(`
          <!DOCTYPE html>
          <html lang="ar" dir="rtl">
            <head>
              <meta charset="UTF-8" />
              <title>  الفاتورة</title>
            </head>
            <body style="font-family: sans-serif; text-align: center; padding: 40px;">
              جاري تجهيز الفاتورة...
            </body>
          </html>
        `);

        printWindow.document.close();
      }

      const blob = await invoicesService.getPdf(invoice.invoice_id);

      if (blob.size === 0 || blob.type !== "application/pdf") {
        throw new Error("ملف PDF غير صالح أو فارغ.");
      }

      objectUrl = URL.createObjectURL(blob);

      if (action === "download") {
        const link = document.createElement("a");

        link.href = objectUrl;
        link.download = `invoice-${invoice.invoice_no ?? invoice.invoice_id}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      } else if (printWindow) {
        const printFrame = printWindow.document.createElement("iframe");

        printFrame.style.position = "fixed";
        printFrame.style.width = "100%";
        printFrame.style.height = "100%";
        printFrame.style.border = "none";
        printFrame.style.inset = "0";

        printWindow.document.body.innerHTML = "";
        printWindow.document.body.style.margin = "0";
        printWindow.document.body.appendChild(printFrame);

        printFrame.onload = () => {
          printWindow?.focus();

          printFrame.contentWindow?.focus();
          printFrame.contentWindow?.print();
        };

        printFrame.src = objectUrl;

        const urlToRevoke = objectUrl;

        window.setTimeout(() => {
          URL.revokeObjectURL(urlToRevoke);
        }, 60_000);

        objectUrl = null;
      }
    } catch (err) {
      printWindow?.close();

      setPdfError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تجهيز ملف PDF."
      );

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    } finally {
      setPdfLoading(false);
    }
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={(event) => event.preventDefault()}
      title="تفاصيل الفاتورة"
      
      showSubmit={false}
      size="xl"
      footerActions={
        <>
          <Button
            type="button"
            variant="primary"
            loading={pdfLoading}
            disabled={!invoice || loading}
            onClick={() => handlePdfAction("print")}
          >
            <Printer size={16} />
            {pdfLoading ? "جارٍ التجهيز..." : "طباعة الفاتورة"}
          </Button>

          <Button
            type="button"
            variant="filter"
            disabled={!invoice || loading || pdfLoading}
            onClick={() => handlePdfAction("download")}
          >
            <Download size={16} />
            تصدير PDF
          </Button>
        </>
      }
    >
      {loading ? (
        <LoadingState message="جارٍ تحميل تفاصيل الفاتورة..." />
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
        >
          {error}
        </div>
      ) : invoice ? (
        <div className="space-y-6">
          {pdfError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger"
            >
              {pdfError}
            </div>
          )}

          {/* Invoice Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <Receipt size={22} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {invoice.invoice_no ?? "مسودة بدون رقم"}
                </h3>

                <p className="mt-1 text-xs text-text-muted">
                  رقم الفاتورة:{" "}
                  {toEnglishDigits(invoice.invoice_id)}
                </p>
              </div>
            </div>

            <StatusBadge
              label={getStatusLabel(invoice.status)}
              variant={getStatusVariant(invoice.status)}
            />
          </div>

          {/* General Information */}
          <section className="space-y-3">
            <h3 className="font-bold text-foreground">
              المعلومات الأساسية
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoItem
                icon={<Hash size={16} />}
                label="رقم الفاتورة"
                value={invoice.invoice_no}
              />

              <InfoItem
                icon={<CalendarDays size={16} />}
                label="تاريخ الإصدار"
                value={formatDate(invoice.issued_at)}
              />

              <InfoItem
                icon={<Hash size={16} />}
                label="رقم الطلب"
                value={invoice.order?.order_no ?? invoice.order_id}
              />

              <InfoItem
                icon={<Store size={16} />}
                label="الفرع"
                value={invoice.order?.branch?.branch_name ?? "—"}
              />

              <InfoItem
                icon={<UserRound size={16} />}
                label="العميل"
                value={
                  invoice.order?.customer?.full_name ?? "عميل نقدي"
                }
              />

              <InfoItem
                icon={<ShoppingBag size={16} />}
                label="نوع الطلب"
                value={
                  invoice.order?.order_type === "DINE_IN"
                    ? "محلي"
                    : invoice.order?.order_type === "TAKEAWAY"
                      ? "سفري"
                      : invoice.order?.order_type === "DELIVERY"
                        ? "توصيل"
                        : "—"
                }
              />
            </div>
          </section>

          {/* Invoice Items */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-foreground">
                المنتجات
              </h3>

              <span className="text-xs text-text-muted">
                {items.length} منتج
              </span>
            </div>

            {items.length > 0 ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-right">
                    <thead className="bg-accent-light">
                      <tr>
                        <th className="px-3 py-3 text-xs font-semibold text-text-secondary">
                          المنتج
                        </th>

                        <th className="px-3 py-3 text-center text-xs font-semibold text-text-secondary">
                          الكمية
                        </th>

                        <th className="px-3 py-3 text-center text-xs font-semibold text-text-secondary">
                          سعر الوحدة
                        </th>

                        <th className="px-3 py-3 text-left text-xs font-semibold text-text-secondary">
                          الإجمالي
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                      {items.map((item) => (
                        <tr key={item.invoice_item_id}>
                          <td className="px-3 py-3">
                            <p className="text-sm font-semibold text-foreground">
                              {item.product_name_snapshot}
                            </p>

                            {item.variant_name_snapshot && (
                              <p className="mt-1 text-xs text-text-muted">
                                {item.variant_name_snapshot}
                              </p>
                            )}
                          </td>

                          <td className="px-3 py-3 text-center text-sm">
                            {toEnglishDigits(item.quantity)}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3 text-center text-sm">
                            {formatAmount(item.unit_price_tx, currency)}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3 text-left text-sm font-semibold">
                            {formatAmount(item.line_total_tx, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="rounded-lg border border-border p-4 text-center text-sm text-text-muted">
                لا توجد منتجات في هذه الفاتورة.
              </p>
            )}
          </section>

          {/* Financial Summary */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 font-bold text-foreground">
              <Calculator size={18} />
              الملخص المالي
            </h3>

            <div className="space-y-3 rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  المجموع الفرعي
                </span>

                <span className="font-medium text-foreground">
                  {formatAmount(invoice.subtotal_tx, currency)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  الخصومات
                </span>

                <span className="font-medium text-danger">
                  -{formatAmount(invoice.discount_tx, currency)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-text-secondary">
                  الضرائب
                </span>

                <span className="font-medium text-foreground">
                  {formatAmount(invoice.tax_tx, currency)}
                </span>
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-foreground">
                    الإجمالي النهائي
                  </span>

                  <span className="text-lg font-bold text-primary">
                    {formatAmount(invoice.total_tx, currency)}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-text-muted">
          لم يتم تحديد فاتورة لعرض تفاصيلها.
        </p>
      )}
    </FormDialog>
  );
}
