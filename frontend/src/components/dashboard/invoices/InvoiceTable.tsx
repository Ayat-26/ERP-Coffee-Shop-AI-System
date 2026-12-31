
"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type { Invoice, InvoiceStatus } from "@/types/invoice";

interface InvoiceTableProps {
  invoices: Invoice[];
  loading?: boolean;
  submitting?: boolean;
  onView: (invoice: Invoice) => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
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

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB-u-nu-latn", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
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

export default function InvoiceTable({
  invoices,
  loading = false,
  submitting = false,
  onView,
  onEdit,
  onDelete,
}: InvoiceTableProps) {
  const columns = [
    {
      key: "invoice_no",
      title: "رقم الفاتورة",
      render: (invoice: Invoice) => (
        <div className="min-w-0">
          <p className="font-semibold text-foreground">
            {invoice.invoice_no ?? "مسودة بدون رقم"}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            #{invoice.invoice_id}
          </p>
        </div>
      ),
    },
    {
      key: "order_no",
      title: "رقم الطلب",
      render: (invoice: Invoice) => (
        <span className="text-sm text-text-secondary">
          {invoice.order?.order_no ?? "—"}
        </span>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (invoice: Invoice) => (
        <span className="text-sm text-text-secondary">
          {invoice.order?.branch?.branch_name ?? "—"}
        </span>
      ),
    },
    {
      key: "customer",
      title: "العميل",
      render: (invoice: Invoice) => (
        <span className="text-sm text-text-secondary">
          {invoice.order?.customer?.full_name ?? "عميل نقدي"}
        </span>
      ),
    },
    {
      key: "total_tx",
      title: "الإجمالي",
      align: "center" as const,
      render: (invoice: Invoice) => (
        <span className="whitespace-nowrap font-semibold text-foreground">
          {formatAmount(invoice.total_tx, invoice.currency_code)}
        </span>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      render: (invoice: Invoice) => (
        <StatusBadge
          label={getStatusLabel(invoice.status)}
          variant={getStatusVariant(invoice.status)}
        />
      ),
    },
    {
      key: "issued_at",
      title: "تاريخ الإصدار",
      render: (invoice: Invoice) => (
        <span className="whitespace-nowrap text-sm text-text-secondary">
          {formatDate(invoice.issued_at)}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={invoices}
      getRowKey={(invoice) => invoice.invoice_id}
      loading={loading}
      emptyTitle="لا توجد فواتير"
      emptyDescription="لم يتم العثور على فواتير مطابقة للبحث أو الفلاتر المحددة."
      actions={(invoice) => (
        <TableActions
          actions={[
            {
              label: "عرض تفاصيل الفاتورة",
              icon: <Eye size={16} />,
              onClick: () => onView(invoice),
              disabled: submitting,
            },
           
           
          ]}
        />
      )}
    />
  );
}
