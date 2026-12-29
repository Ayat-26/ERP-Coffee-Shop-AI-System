"use client";

import { useEffect, useState } from "react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type {
  CafeTable,
  CafeTablePayload,
  CafeTableStatus,
} from "@/types/cafe-table";

interface CafeTableFormProps {
  table: CafeTable | null;
  values: CafeTablePayload;
  onChange: (values: CafeTablePayload) => void;
  submitting?: boolean;
  readOnly?: boolean;
}

const statusOptions = [
  { label: "متاحة", value: "AVAILABLE" },
  { label: "مشغولة", value: "OCCUPIED" },
  { label: "محجوزة", value: "RESERVED" },
  { label: "خارج الخدمة", value: "OUT_OF_SERVICE" },
];

export default function CafeTableForm({
  table,
  values,
  onChange,
  submitting = false,
  readOnly = false,
}: CafeTableFormProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [branchesError, setBranchesError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadBranches() {
      try {
        setLoadingBranches(true);
        setBranchesError("");

        const response =
          await branchService.getAvailableForTransactions();

        if (mounted) {
          setBranches(response.data.items);
        }
      } catch (error) {
        if (mounted) {
          setBranchesError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل الفروع."
          );
        }
      } finally {
        if (mounted) {
          setLoadingBranches(false);
        }
      }
    }

    void loadBranches();

    return () => {
      mounted = false;
    };
  }, []);

  function updateField<K extends keyof CafeTablePayload>(
    key: K,
    value: CafeTablePayload[K]
  ) {
    onChange({
      ...values,
      [key]: value,
    });
  }

  const branchOptions = branches.map((branch) => ({
    label: branch.branch_name,
    value: String(branch.branch_id),
  }));

  return (
    <div className="space-y-5">
      <Input
        id="table_code"
        name="table_code"
        label="رقم أو رمز الطاولة"
        type="text"
        value={values.table_code}
        onChange={(event) =>
          updateField("table_code", event.target.value)
        }
        placeholder="مثال: T-01"
        disabled={submitting || readOnly}
        required
        maxLength={50}
        dir="rtl"
      />

      <Select
        id="branch_id"
        name="branch_id"
        label="الفرع"
        value={values.branch_id ? String(values.branch_id) : ""}
        onChange={(event) =>
          updateField(
            "branch_id",
            event.target.value ? Number(event.target.value) : 0
          )
        }
        options={branchOptions}
        placeholder={
          loadingBranches ? "جارٍ تحميل الفروع..." : "اختر الفرع"
        }
        disabled={submitting || readOnly || loadingBranches}
        required
        error={branchesError}
      />

      <Input
        id="capacity"
        name="capacity"
        label="السعة (عدد الأشخاص)"
        type="number"
        min={1}
        step={1}
        value={String(values.capacity)}
        onChange={(event) =>
          updateField(
            "capacity",
            Math.max(1, Math.floor(Number(event.target.value) || 1))
          )
        }
        placeholder="مثال: 4"
        disabled={submitting || readOnly}
        required
      />

      <Select
        id="status"
        name="status"
        label="حالة الطاولة"
        value={values.status}
        onChange={(event) =>
          updateField(
            "status",
            event.target.value as CafeTableStatus
          )
        }
        options={statusOptions}
        placeholder="اختر حالة الطاولة"
        disabled={submitting || readOnly}
        required
      />

      {table && (
        <div className="rounded-lg bg-surface-secondary/50 p-3 text-xs text-text-secondary">
          عدد الطلبات المرتبطة بهذه الطاولة:
          <span className="ms-1 font-semibold tabular-nums" dir="rtl">
            {new Intl.NumberFormat("en-US").format(
              table.orders_count ?? 0
            )}
          </span>
        </div>
      )}
    </div>
  );
}