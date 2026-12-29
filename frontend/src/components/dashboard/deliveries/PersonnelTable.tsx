
"use client";

import {
  Eye,
  Pencil,
  Power,
  UserRound,
  Bike,
  Car,
  BikeIcon,
  Truck,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  DeliveryPersonnel,
  DeliveryPagination,
} from "@/types/delivery";

interface PersonnelTableProps {
  personnel: DeliveryPersonnel[];
  pagination: DeliveryPagination;
  onView: (person: DeliveryPersonnel) => void;
  onEdit: (person: DeliveryPersonnel) => void;
  onToggleStatus: (person: DeliveryPersonnel) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

const vehicleConfig: Record<
  string,
  {
    label: string;
    icon: React.ReactNode;
  }
> = {
  MOTORCYCLE: {
    label: "دراجة نارية",
    icon: <Bike size={16} />,
  },
  CAR: {
    label: "سيارة",
    icon: <Car size={16} />,
  },
  BICYCLE: {
    label: "دراجة هوائية",
    icon: <BikeIcon size={16} />,
  },
  OTHER: {
    label: "أخرى",
    icon: <Truck size={16} />,
  },
};

export default function PersonnelTable({
  personnel,
  pagination,
  onView,
  onEdit,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: PersonnelTableProps) {
  const columns = [
    {
      key: "full_name",
      title: "اسم المندوب",
      render: (person: DeliveryPersonnel) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <UserRound size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {person.full_name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              رقم المندوب: {person.delivery_person_id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      title: "رقم الهاتف",
      render: (person: DeliveryPersonnel) => (
        <span className="text-sm text-text-secondary" dir="rtl">
          {person.phone ?? "—"}
        </span>
      ),
    },
    {
      key: "vehicle_type",
      title: "نوع المركبة",
      render: (person: DeliveryPersonnel) => {
        const vehicle = person.vehicle_type
          ? vehicleConfig[person.vehicle_type]
          : null;

        return (
          <span className="inline-flex items-center gap-2 text-sm text-text-secondary">
            {vehicle?.icon ?? <Truck size={16} />}
            {vehicle?.label ?? person.vehicle_type ?? "—"}
          </span>
        );
      },
    },
    {
      key: "vehicle_plate",
      title: "رقم اللوحة",
      render: (person: DeliveryPersonnel) => (
        <span className="text-sm text-text-secondary" dir="rtl">
          {person.vehicle_plate ?? "—"}
        </span>
      ),
    },
    {
      key: "deliveries_count",
      title: "عمليات التوصيل",
      align: "center" as const,
      render: (person: DeliveryPersonnel) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {person.deliveries_count ?? 0}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (person: DeliveryPersonnel) => (
        <StatusBadge
          label={person.is_active ? "نشط" : "غير نشط"}
          variant={person.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <DataTable
        columns={columns}
        data={personnel}
        getRowKey={(person) => person.delivery_person_id}
        loading={loading}
        emptyTitle="لا يوجد مناديب توصيل"
        emptyDescription="لم يتم العثور على مناديب مطابقين للبحث أو الفلاتر المحددة."
        actions={(person) => (
          <TableActions
            actions={[
              {
                label: "عرض المندوب",
                icon: <Eye size={16} />,
                onClick: () => onView(person),
                disabled: submitting,
              },
              {
                label: "تعديل بيانات المندوب",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(person),
                disabled: submitting,
              },
              {
                label: person.is_active
                  ? "تعطيل المندوب"
                  : "تفعيل المندوب",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(person),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && personnel.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <Pagination
            currentPage={pagination.current_page}
            totalPages={pagination.last_page}
            totalItems={pagination.total}
            perPage={pagination.per_page}
            onPageChange={onPageChange}
            disabled={submitting}
          />
        </div>
      )}
    </div>
  );
}
