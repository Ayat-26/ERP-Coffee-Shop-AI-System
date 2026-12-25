
"use client";

import {
  Building2,
  Eye,
  Monitor,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/shared/DataTable";

import TableActions from "@/components/dashboard/shared/TableActions";
import StatusBadge from "@/components/dashboard/shared/StatusBadge";
import Pagination from "@/components/dashboard/shared/Pagination";

import type { PosTerminal } from "@/types/pos";

interface PosTerminalsTableProps {
  terminals: PosTerminal[];
  loading: boolean;
  submitting: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  perPage: number;
  onView: (terminal: PosTerminal) => void;
  onEdit: (terminal: PosTerminal) => void;
  onToggleStatus: (terminal: PosTerminal) => void;
  onDelete: (terminal: PosTerminal) => void;
  onPageChange: (page: number) => void;
}

export default function PosTerminalsTable({
  terminals,
  loading,
  submitting,
  currentPage,
  totalPages,
  totalItems,
  perPage,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
  onPageChange,
}: PosTerminalsTableProps) {
  const columns: DataTableColumn<PosTerminal>[] = [
    {
      key: "terminal",
      title: "الجهاز",
      render: (terminal) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Monitor size={20} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {terminal.terminal_name}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              {terminal.terminal_code}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "branch",
      title: "الفرع",
      render: (terminal) => (
        <div className="flex items-center gap-2 text-sm">
          <Building2 size={15} className="shrink-0 text-text-muted" />
          <span>
            {terminal.branch?.branch_name ??
              `الفرع رقم ${terminal.branch_id}`}
          </span>
        </div>
      ),
    },
    {
      key: "serial",
      title: "الرقم التسلسلي",
      render: (terminal) => (
        <span className="text-sm text-text-secondary">
          {terminal.device_serial || "غير محدد"}
        </span>
      ),
    },
    {
      key: "status",
      title: "الحالة",
      align: "center",
      render: (terminal) => (
        <StatusBadge
          label={terminal.is_active ? "نشط" : "غير نشط"}
          variant={terminal.is_active ? "success" : "danger"}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={terminals}
        getRowKey={(terminal) => terminal.terminal_id}
        loading={loading}
        emptyTitle="لا توجد أجهزة نقاط بيع"
        emptyDescription="لا توجد أجهزة تطابق معايير البحث والتصفية."
        actions={(terminal) => (
          <TableActions
            actions={[
              {
                label: "عرض التفاصيل",
                icon: <Eye size={16} />,
                onClick: () => onView(terminal),
              },
              {
                label: "تعديل",
                icon: <Pencil size={16} />,
                onClick: () => onEdit(terminal),
              },
              {
                label: terminal.is_active ? "تعطيل الجهاز" : "تفعيل الجهاز",
                icon: <Power size={16} />,
                onClick: () => onToggleStatus(terminal),
                disabled: submitting,
              },
              {
                label: "حذف",
                icon: <Trash2 size={16} />,
                variant: "danger",
                onClick: () => onDelete(terminal),
              },
            ]}
          />
        )}
      />

      {!loading && totalItems > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          perPage={perPage}
          onPageChange={onPageChange}
          disabled={submitting}
        />
      )}
    </div>
  );
}
