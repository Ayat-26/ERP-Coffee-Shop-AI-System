"use client";

import { useEffect, useState } from "react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Checkbox from "@/components/ui/Checkbox";

import { branchService } from "@/services/branch.service";

import type { Branch } from "@/types/branch";
import type {
  WorkShift,
  WorkShiftPayload,
} from "@/types/work-shift";

interface WorkShiftFormProps {
  workShift: WorkShift | null;
  values: WorkShiftPayload;
  onChange: (values: WorkShiftPayload) => void;
  submitting?: boolean;
  readOnly?: boolean;
}

export default function WorkShiftForm({
  workShift,
  values,
  onChange,
  submitting = false,
  readOnly = false,
}: WorkShiftFormProps) {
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

  function updateField<K extends keyof WorkShiftPayload>(
    key: K,
    value: WorkShiftPayload[K]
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
        id="shift_name"
        name="shift_name"
        label="اسم الوردية"
        type="text"
        value={values.shift_name}
        onChange={(event) =>
          updateField("shift_name", event.target.value)
        }
        placeholder="أدخل اسم الوردية"
        disabled={submitting || readOnly}
        required
        maxLength={80}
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="start_time"
          name="start_time"
          label="وقت بداية الوردية"
          type="time"
          value={values.start_time}
          onChange={(event) =>
            updateField("start_time", event.target.value)
          }
          disabled={submitting || readOnly}
          required
          dir="rtl"
        />

        <Input
          id="end_time"
          name="end_time"
          label="وقت نهاية الوردية"
          type="time"
          value={values.end_time}
          onChange={(event) =>
            updateField("end_time", event.target.value)
          }
          disabled={submitting || readOnly}
          required
          dir="rtl"
        />
      </div>

      <Input
        id="break_minutes"
        name="break_minutes"
        label="مدة الاستراحة بالدقائق"
        type="number"
        min={0}
        step={5}
        value={String(values.break_minutes)}
        onChange={(event) =>
          updateField(
            "break_minutes",
            Math.max(0, Number(event.target.value) || 0)
          )
        }
        placeholder="مثال: 30"
        disabled={submitting || readOnly}
        required
      />

      <div className="rounded-lg border border-border bg-surface-secondary/50 p-4">
        <Checkbox
          name="is_active"
          label="وردية نشطة"
          description="يمكن استخدام قالب الوردية النشط عند إعداد جداول دوام الموظفين."
          checked={values.is_active}
          onChange={(event) =>
            updateField("is_active", event.target.checked)
          }
          disabled={submitting || readOnly}
        />
      </div>

      {workShift && (
        <div className="rounded-lg bg-surface-secondary/50 p-3 text-xs text-text-secondary">
          عدد جداول الموظفين المرتبطة بهذه الوردية:{" "}
          <span className="font-semibold tabular-nums" dir="rtl">
            {new Intl.NumberFormat("en-US").format(
              workShift.employee_schedules_count ?? 0
            )}
          </span>
        </div>
      )}
    </div>
  );
}