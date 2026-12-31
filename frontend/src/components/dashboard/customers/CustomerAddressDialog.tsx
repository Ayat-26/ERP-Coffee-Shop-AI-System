
"use client";

import { useEffect, useState, type FormEvent } from "react";

import FormDialog from "@/components/dashboard/forms/FormDialog";
import CustomerAddressForm from "./CustomerAddressForm";

import type {
  CustomerAddress,
  CustomerAddressPayload,
} from "@/types/customer";

interface CustomerAddressDialogProps {
  open: boolean;
  onClose: () => void;
  address?: CustomerAddress | null;
  submitting?: boolean;
  onSubmit: (values: CustomerAddressPayload) => Promise<void>;
}

const emptyValues: CustomerAddressPayload = {
  label: "",
  address_text: "",
  city: "",
  landmark: "",
  is_default: false,
};

export default function CustomerAddressDialog({
  open,
  onClose,
  address,
  submitting = false,
  onSubmit,
}: CustomerAddressDialogProps) {
  const [values, setValues] =
    useState<CustomerAddressPayload>(emptyValues);

  useEffect(() => {
    if (!open) return;

    if (address) {
      setValues({
        label: address.label ?? "",
        address_text: address.address_text,
        city: address.city ?? "",
        landmark: address.landmark ?? "",
        is_default: address.is_default,
      });
    } else {
      setValues({ ...emptyValues });
    }
  }, [open, address]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={address ? "تعديل عنوان العميل" : "إضافة عنوان جديد"}
      loading={submitting}
      disabled={!values.address_text.trim()}
      submitLabel={address ? "حفظ التعديلات" : "إضافة العنوان"}
      loadingLabel="جارٍ حفظ العنوان..."
      size="md"
    >
      <CustomerAddressForm
        values={values}
        onChange={setValues}
        submitting={submitting}
      />
    </FormDialog>
  );
}
