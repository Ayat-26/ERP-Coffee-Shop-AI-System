
"use client";

import { useEffect, useState } from "react";
import {
  UserRound,
  Phone,
  Mail,
  Building2,
  MapPin,
  Plus,
} from "lucide-react";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";

import CustomerAddresses from "./CustomerAddresses";
import { customerService } from "@/services/customer.service";

import type {
  Customer,
  CustomerAddress,
} from "@/types/customer";

interface CustomerDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  customer: Customer | null;
  onAddAddress: () => void;
  onEditAddress: (address: CustomerAddress) => void;
  onDeleteAddress: (address: CustomerAddress) => void;
}

export default function CustomerDetailsDialog({
  open,
  onClose,
  customer,
  onAddAddress,
  onEditAddress,
  onDeleteAddress,
}: CustomerDetailsDialogProps) {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadAddresses() {
      if (!open || !customer) {
        setAddresses([]);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await customerService.getAddresses(
          customer.customer_id
        );

        if (mounted) {
          setAddresses(response.data);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "تعذر تحميل عناوين العميل."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadAddresses();

    return () => {
      mounted = false;
    };
  }, [open, customer]);

  if (!customer) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تفاصيل العميل"
      description={`بيانات العميل ${customer.customer_no}`}
      size="lg"
    >
      <div className="space-y-6">
        <section className="rounded-xl bg-surface-secondary p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
                {customer.customer_type === "CORPORATE" ? (
                  <Building2 size={22} />
                ) : (
                  <UserRound size={22} />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-foreground">
                  {customer.full_name}
                </h3>
                <p className="mt-1 text-xs text-text-secondary" dir="ltr">
                  {customer.customer_no}
                </p>
              </div>
            </div>

            <StatusBadge
              label={customer.is_active ? "نشط" : "غير نشط"}
              variant={customer.is_active ? "success" : "danger"}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm">
              <UserRound size={16} className="shrink-0 text-text-muted" />
              <span className="text-text-secondary">نوع العميل:</span>
              <span className="font-medium text-foreground">
                {customer.customer_type === "CORPORATE" ? "شركة" : "فرد"}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Phone size={16} className="shrink-0 text-text-muted" />
              <span className="text-text-secondary">الهاتف:</span>
              <span className="font-medium text-foreground" dir="ltr">
                {customer.phone || "—"}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Mail size={16} className="shrink-0 text-text-muted" />
              <span className="text-text-secondary">البريد:</span>
              <span className="min-w-0 truncate font-medium text-foreground" dir="ltr">
                {customer.email || "—"}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Building2 size={16} className="shrink-0 text-text-muted" />
              <span className="text-text-secondary">الرقم الضريبي:</span>
              <span className="font-medium text-foreground">
                {customer.tax_no || "—"}
              </span>
            </div>
          </div>

          {customer.notes && (
            <div className="mt-4 border-t border-border pt-4">
              <p className="mb-1 text-xs font-medium text-text-secondary">
                ملاحظات
              </p>
              <p className="text-sm leading-6 text-foreground">
                {customer.notes}
              </p>
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-bold text-foreground">
                <MapPin size={18} />
                عناوين العميل
              </h3>
              <p className="mt-1 text-xs text-text-secondary">
                العناوين المسجلة لهذا العميل
              </p>
            </div>

            <Button
              type="button"
              variant="add"
              onClick={onAddAddress}
            >
              <Plus size={16} />
              إضافة عنوان
            </Button>
          </div>

          {error ? (
            <p className="rounded-lg bg-danger-light p-3 text-sm text-danger">
              {error}
            </p>
          ) : (
            <CustomerAddresses
              addresses={addresses}
              loading={loading}
              onEdit={onEditAddress}
              onDelete={onDeleteAddress}
            />
          )}
        </section>
      </div>
    </Modal>
  );
}
