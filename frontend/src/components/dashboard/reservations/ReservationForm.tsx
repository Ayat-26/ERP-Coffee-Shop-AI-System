"use client";

import { useEffect, useState } from "react";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import { branchService } from "@/services/branch.service";
import { cafeTablesService } from "@/services/cafe-tables.service";
import { reservationService } from "@/services/reservation.service";

import type { Branch } from "@/types/branch";
import type { CafeTable } from "@/types/cafe-table";
import type {
  ReservationPayload,
  ReservationStatus,
} from "@/types/reservation";

interface ReservationFormProps {
  values: ReservationPayload;
  onChange: (values: ReservationPayload) => void;
  submitting?: boolean;
  readOnly?: boolean;
}

const statusOptions = [
  { label: "قيد الانتظار", value: "PENDING" },
  { label: "مؤكد", value: "CONFIRMED" },
  { label: "تم التسكين", value: "SEATED" },
  { label: "مكتمل", value: "COMPLETED" },
  { label: "ملغي", value: "CANCELLED" },
  { label: "لم يحضر", value: "NO_SHOW" },
];

export default function ReservationForm({
  values,
  onChange,
  submitting = false,
  readOnly = false,
}: ReservationFormProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [customers, setCustomers] = useState<
    Awaited<ReturnType<typeof reservationService.getCustomers>>["data"]["items"]
  >([]);

  const [customerSearch, setCustomerSearch] = useState("");

  const [loadingBranches, setLoadingBranches] = useState(false);
  const [loadingTables, setLoadingTables] = useState(false);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const [branchesError, setBranchesError] = useState("");
  const [tablesError, setTablesError] = useState("");
  const [customersError, setCustomersError] = useState("");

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

  useEffect(() => {
    let mounted = true;

    async function loadTables() {
      if (!values.branch_id) {
        setTables([]);
        return;
      }

      try {
        setLoadingTables(true);
        setTablesError("");

        const response = await cafeTablesService.getAll({
          search: "",
          branch_id: String(values.branch_id),
          status: "",
          page: 1,
          per_page: 100,
        });

        if (mounted) {
          setTables(response.data.items);
        }
      } catch (error) {
        if (mounted) {
          setTablesError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل الطاولات."
          );
        }
      } finally {
        if (mounted) {
          setLoadingTables(false);
        }
      }
    }

    void loadTables();

    return () => {
      mounted = false;
    };
  }, [values.branch_id]);

  useEffect(() => {
    let mounted = true;

    async function loadCustomers() {
      try {
        setLoadingCustomers(true);
        setCustomersError("");

        const response =
          await reservationService.getCustomers(customerSearch);

        if (mounted) {
          setCustomers(response.data.items);
        }
      } catch (error) {
        if (mounted) {
          setCustomersError(
            error instanceof Error
              ? error.message
              : "تعذر تحميل العملاء."
          );
        }
      } finally {
        if (mounted) {
          setLoadingCustomers(false);
        }
      }
    }

    void loadCustomers();

    return () => {
      mounted = false;
    };
  }, [customerSearch]);

  function updateField<K extends keyof ReservationPayload>(
    key: K,
    value: ReservationPayload[K]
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

  const tableOptions = tables
    .filter((table) => table.status !== "OUT_OF_SERVICE")
    .map((table) => ({
      label: `${table.table_code} - السعة ${table.capacity}`,
      value: String(table.table_id),
    }));

  const customerOptions = customers.map((customer) => ({
    label: customer.phone
      ? `${customer.full_name} - ${customer.phone}`
      : customer.full_name,
    value: String(customer.customer_id),
  }));

  return (
    <div className="space-y-5">
      <Select
        id="branch_id"
        name="branch_id"
        label="الفرع"
        value={values.branch_id ? String(values.branch_id) : ""}
        onChange={(event) => {
          onChange({
            ...values,
            branch_id: event.target.value
              ? Number(event.target.value)
              : 0,
            table_id: 0,
          });
        }}
        options={branchOptions}
        placeholder={
          loadingBranches ? "جارٍ تحميل الفروع..." : "اختر الفرع"
        }
        disabled={submitting || readOnly || loadingBranches}
        required
        error={branchesError}
      />

      <Select
        id="table_id"
        name="table_id"
        label="الطاولة"
        value={values.table_id ? String(values.table_id) : ""}
        onChange={(event) =>
          updateField(
            "table_id",
            event.target.value ? Number(event.target.value) : 0
          )
        }
        options={tableOptions}
        placeholder={
          !values.branch_id
            ? "اختر الفرع أولاً"
            : loadingTables
              ? "جارٍ تحميل الطاولات..."
              : "اختر الطاولة"
        }
        disabled={
          submitting ||
          readOnly ||
          !values.branch_id ||
          loadingTables
        }
        required
        error={tablesError}
      />

      <Input
        id="customer_search"
        name="customer_search"
        label="البحث عن عميل"
        type="text"
        value={customerSearch}
        onChange={(event) => setCustomerSearch(event.target.value)}
        placeholder="ابحث بالاسم أو رقم الهاتف أو رقم العميل"
        disabled={submitting || readOnly}
      />

      <Select
        id="customer_id"
        name="customer_id"
        label="العميل"
        value={values.customer_id ? String(values.customer_id) : ""}
        onChange={(event) =>
          updateField(
            "customer_id",
            event.target.value ? Number(event.target.value) : 0
          )
        }
        options={customerOptions}
        placeholder={
          loadingCustomers ? "جارٍ تحميل العملاء..." : "اختر العميل"
        }
        disabled={submitting || readOnly || loadingCustomers}
        required
        error={customersError}
      />

      <Input
        id="start_at"
        name="start_at"
        label="وقت بداية الحجز"
        type="datetime-local"
        value={values.start_at}
        onChange={(event) =>
          updateField("start_at", event.target.value)
        }
        disabled={submitting || readOnly}
        required
      />

      <Input
        id="end_at"
        name="end_at"
        label="وقت نهاية الحجز"
        type="datetime-local"
        value={values.end_at}
        onChange={(event) =>
          updateField("end_at", event.target.value)
        }
        disabled={submitting || readOnly}
        required
      />

      <Input
        id="guests_count"
        name="guests_count"
        label="عدد الضيوف"
        type="number"
        min={1}
        step={1}
        value={String(values.guests_count)}
        onChange={(event) =>
          updateField(
            "guests_count",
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
        label="حالة الحجز"
        value={values.status ?? "PENDING"}
        onChange={(event) =>
          updateField("status", event.target.value as ReservationStatus)
        }
        options={statusOptions}
        placeholder="اختر حالة الحجز"
        disabled={submitting || readOnly}
        required
      />
    </div>
  );
}