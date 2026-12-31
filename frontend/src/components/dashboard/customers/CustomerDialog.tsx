
"use client";

import { useEffect, useState, type FormEvent } from "react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import CustomerForm from "./CustomerForm";

import type {
  Customer,
  CustomerPayload,
  CustomerType,
} from "@/types/customer";

interface CustomerDialogProps {
  open: boolean;
  onClose: () => void;
  customer?: Customer | null;
  submitting?: boolean;
  onSubmit: (values: CustomerPayload) => Promise<void>;
}

const emptyValues: CustomerPayload = {
  full_name: "",
  phone: "",
  email: "",
  customer_type: "INDIVIDUAL",
  tax_no: "",
  notes: "",
  is_active: true,
};

export default function CustomerDialog({
  open,
  onClose,
  customer,
  submitting = false,
  onSubmit,
}: CustomerDialogProps) {
  const [values, setValues] =
    useState<CustomerPayload>(emptyValues);

  const isViewMode = Boolean(customer) && false;

  useEffect(() => {
    if (!open) return;

    if (customer) {
      setValues({
        full_name: customer.full_name,
        phone: customer.phone ?? "",
        email: customer.email ?? "",
        customer_type: customer.customer_type as CustomerType,
        tax_no: customer.tax_no ?? "",
        notes: customer.notes ?? "",
        is_active: customer.is_active,
      });
    } else {
      setValues({ ...emptyValues });
    }
  }, [open, customer]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit(values);
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={customer ? "تعديل بيانات العميل" : "إضافة عميل جديد"}
      loading={submitting}
      disabled={!values.full_name.trim()}
      submitLabel={customer ? "حفظ التعديلات" : "إضافة العميل"}
      loadingLabel="جارٍ حفظ بيانات العميل..."
      size="lg"
    >
      <CustomerForm
        values={values}
        onChange={setValues}
        submitting={submitting}
        readOnly={isViewMode}
      />
    </FormDialog>
  );
}
