
"use client";

import {
  MapPin,
  Pencil,
  Trash2,
  Star,
  Building2,
  MapPinned,
} from "lucide-react";

import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Button from "@/components/ui/Button";

import type { CustomerAddress } from "@/types/customer";

interface CustomerAddressesProps {
  addresses: CustomerAddress[];
  loading?: boolean;
  onEdit: (address: CustomerAddress) => void;
  onDelete: (address: CustomerAddress) => void;
}

export default function CustomerAddresses({
  addresses,
  loading = false,
  onEdit,
  onDelete,
}: CustomerAddressesProps) {
  if (loading) {
    return (
      <div className="py-8 text-center text-sm text-text-secondary">
        جارٍ تحميل العناوين...
      </div>
    );
  }

  if (addresses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl bg-surface-secondary px-4 py-10 text-center">
        <MapPinned size={32} className="mb-3 text-text-muted" />

        <p className="text-sm font-semibold text-foreground">
          لا توجد عناوين مسجلة
        </p>

        <p className="mt-1 text-xs text-text-secondary">
          يمكنك إضافة عنوان جديد لهذا العميل.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {addresses.map((address) => (
        <article
          key={address.address_id}
          className="rounded-xl border border-border bg-surface p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <MapPin size={19} />
              </div>

              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-foreground">
                    {address.label || "عنوان بدون تسمية"}
                  </h3>

                  {address.is_default && (
                    <StatusBadge
                      label="العنوان الافتراضي"
                      variant="success"
                      icon={<Star size={12} />}
                    />
                  )}
                </div>

                <p className="text-sm leading-6 text-text-secondary">
                  {address.address_text}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="filter"
                onClick={() => onEdit(address)}
                className="!h-8 !w-8 !p-0"
              >
                <Pencil size={15} />
              </Button>

              <Button
                type="button"
                variant="danger"
                onClick={() => onDelete(address)}
                className="!h-8 !w-8 !p-0"
              >
                <Trash2 size={15} />
              </Button>
            </div>
          </div>

          {(address.city || address.landmark) && (
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3 text-xs text-text-secondary">
              {address.city && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={14} />
                  {address.city}
                </span>
              )}

              {address.landmark && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} />
                  {address.landmark}
                </span>
              )}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
