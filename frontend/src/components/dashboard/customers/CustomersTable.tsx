"use client";

import { Eye, Pencil, Trash2, MapPin } from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import type { Customer } from "@/types/customer";

interface CustomersTableProps {
  customers: Customer[];
  loading: boolean;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onAddAddress: (customer: Customer) => void;
  submitting?: boolean;
}

export default function CustomersTable({
  customers,
  loading,
  onView,
  onEdit,
  onDelete,
  onAddAddress,
  submitting = false,
}: CustomersTableProps) {
  const columns = [
    {
      key: "customer_no",
      title: "رقم العميل",
      width: "110px",
      render: (customer: Customer) => (
        <span className="font-semibold text-primary" dir="ltr">
          {customer.customer_no}
        </span>
      ),
    },
    {
      key: "full_name",
      title: "اسم العميل",
      render: (customer: Customer) => (
        <span className="font-medium">{customer.full_name}</span>
      ),
    },
    {
      key: "phone",
      title: "رقم الهاتف",
      render: (customer: Customer) => (
        <span dir="ltr" className="inline-block">
          {customer.phone || "—"}
        </span>
      ),
    },
    {
      key: "email",
      title: "البريد الإلكتروني",
      render: (customer: Customer) => (
        <span dir="ltr" className="inline-block max-w-[180px] truncate">
          {customer.email || "—"}
        </span>
      ),
    },
    {
      key: "customer_type",
      title: "نوع العميل",
      render: (customer: Customer) => (
        <StatusBadge
          label={customer.customer_type === "CORPORATE" ? "شركة" : "فرد"}
          variant={
            customer.customer_type === "CORPORATE" ? "info" : "neutral"
          }
        />
      ),
    },
    {
      key: "addresses",
      title: "العناوين",
      align: "center" as const,
      render: (customer: Customer) => (
        <span className="inline-flex items-center gap-1 text-text-secondary">
          {customer.addresses?.length ?? 0}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (customer: Customer) => (
        <StatusBadge
          label={customer.is_active ? "نشط" : "غير نشط"}
          variant={customer.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={customers}
      getRowKey={(customer) => customer.customer_id}
      loading={loading}
      emptyTitle="لا يوجد عملاء"
      emptyDescription="لم تتم إضافة أي عملاء حتى الآن."
      actions={(customer) => (
        <TableActions
          actions={[
            {
              label: "عرض العميل",
              icon: <Eye size={16} />,
              onClick: () => onView(customer),
              disabled: submitting,
            },
            {
              label: "تعديل بيانات العميل",
              icon: <Pencil size={16} />,
              onClick: () => onEdit(customer),
              disabled: submitting,
            },
            {
              label: "إضافة عنوان",
              icon: <MapPin size={16} />,
              onClick: () => onAddAddress(customer),
              disabled: submitting,
            },
            {
              label: "حذف العميل",
              icon: <Trash2 size={16} />,
              onClick: () => onDelete(customer),
              disabled: submitting,
              variant: "danger",
            },
          ]}
        />
      )}
    />
  );
}