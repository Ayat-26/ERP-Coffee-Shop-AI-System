"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Power,
  Clock,
  CalendarDays,
} from "lucide-react";

import DataTable from "@/components/dashboard/shared/DataTable";
import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type {
  WorkShift,
  WorkShiftPagination,
} from "@/types/work-shift";

interface WorkShiftsTableProps {
  workShifts: WorkShift[];
  pagination: WorkShiftPagination;
  onView: (workShift: WorkShift) => void;
  onEdit: (workShift: WorkShift) => void;
  onDelete: (workShift: WorkShift) => void;
  onToggleStatus: (workShift: WorkShift) => void;
  onPageChange: (page: number) => void;
  submitting?: boolean;
  loading?: boolean;
}

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

function formatTime(time: string) {
  return time.slice(0, 5);
}

export default function WorkShiftsTable({
  workShifts,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  submitting = false,
  loading = false,
}: WorkShiftsTableProps) {
  const columns = [
    {
      key: "shift_name",
      title: "اسم الوردية",
      render: (workShift: WorkShift) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <CalendarDays size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {workShift.shift_name}
            </p>

            <p className="mt-0.5 text-xs text-text-muted">
              {workShift.branch?.branch_code ?? "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (workShift: WorkShift) => (
        <span className="text-sm text-text-secondary">
          {workShift.branch?.branch_name ?? "—"}
        </span>
      ),
    },
    {
      key: "start_time",
      title: "وقت البداية",
      render: (workShift: WorkShift) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary">
          <Clock size={14} className="text-text-muted" />
          <span dir="rtl">
            {formatTime(workShift.start_time)}
          </span>
        </span>
      ),
    },
    {
      key: "end_time",
      title: "وقت النهاية",
      render: (workShift: WorkShift) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary">
          <Clock size={14} className="text-text-muted" />
          <span dir="rtl">
            {formatTime(workShift.end_time)}
          </span>
        </span>
      ),
    },
    {
      key: "break_minutes",
      title: "الاستراحة",
      align: "center" as const,
      render: (workShift: WorkShift) => (
        <span className="inline-flex min-w-12 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {numberFormatter.format(workShift.break_minutes)} دقيقة
        </span>
      ),
    },
    {
      key: "employee_schedules_count",
      title: "جداول الموظفين",
      align: "center" as const,
      render: (workShift: WorkShift) => (
        <span className="inline-flex min-w-8 items-center justify-center rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {numberFormatter.format(
            workShift.employee_schedules_count ?? 0
          )}
        </span>
      ),
    },
    {
      key: "is_active",
      title: "الحالة",
      render: (workShift: WorkShift) => (
        <StatusBadge
          label={workShift.is_active ? "نشطة" : "غير نشطة"}
          variant={workShift.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <DataTable
        columns={columns}
        data={workShifts}
        getRowKey={(workShift) => workShift.work_shift_id}
        loading={loading}
        emptyTitle="لا توجد قوالب ورديات"
        emptyDescription="لم يتم العثور على قوالب ورديات مطابقة للبحث أو الفلاتر المحددة."
        actions={(workShift) => (
          <TableActions
            actions={[
              {
                label: "عرض الوردية",
                icon: <Eye size={16} />,
                onClick: () => onView(workShift),
                disabled: submitting,
              },
              {
                label: "تعديل الوردية",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(workShift),
                disabled: submitting,
              },
              {
                label: workShift.is_active
                  ? "تعطيل الوردية"
                  : "تفعيل الوردية",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(workShift),
                disabled: submitting,
              },
              {
                label: "حذف الوردية",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(workShift),
                disabled: submitting,
              },
            ]}
          />
        )}
      />

      {!loading && workShifts.length > 0 && (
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