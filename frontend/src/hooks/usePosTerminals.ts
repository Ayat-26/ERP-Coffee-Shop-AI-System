
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { posTerminalService } from "@/services/pos-terminal.service";
import { branchService } from "@/services/branch.service";

import type { PosTerminal } from "@/types/pos";
import type { Branch } from "@/types/branch";

import type {
  PosTerminalFilters,
  PosTerminalPayload,
  PosTerminalStats,
  CashRegisterOption,
} from "@/types/pos-terminal";

const INITIAL_FILTERS: PosTerminalFilters = {
  search: "",
  branch_id: "all",
  status: "all",
  page: 1,
  per_page: 10,
};

export function usePosTerminals() {
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);

  const [cashRegisters, setCashRegisters] = useState<
    CashRegisterOption[]
  >([]);

  const [cashRegistersLoading, setCashRegistersLoading] =
    useState(false);

  const [cashRegistersError, setCashRegistersError] = useState("");

  const cashRegistersRequestId = useRef(0);

  const [filters, setFilters] =
    useState<PosTerminalFilters>(INITIAL_FILTERS);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [terminalResponse, branchResponse] = await Promise.all([
        posTerminalService.getAll({ per_page: 100, page: 1 }),
        branchService.getAvailableForTransactions(),
      ]);

      setTerminals(terminalResponse.data?.data ?? []);
      setBranches(branchResponse.data?.items ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل أجهزة نقاط البيع.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const loadCashRegisters = useCallback(
    async (branchId: number) => {
      const requestId = ++cashRegistersRequestId.current;

      if (!branchId) {
        setCashRegisters([]);
        setCashRegistersError("");
        setCashRegistersLoading(false);
        return;
      }

      try {
        setCashRegistersLoading(true);
        setCashRegistersError("");
        setCashRegisters([]);

        const response =
          await posTerminalService.getCashRegisters(branchId);

        if (requestId === cashRegistersRequestId.current) {
          setCashRegisters(response.data ?? []);
        }
      } catch (err) {
        if (requestId === cashRegistersRequestId.current) {
          setCashRegisters([]);
          setCashRegistersError(
            err instanceof Error
              ? err.message
              : "تعذر تحميل أدراج الصندوق.",
          );
        }
      } finally {
        if (requestId === cashRegistersRequestId.current) {
          setCashRegistersLoading(false);
        }
      }
    },
    [],
  );

  const stats = useMemo<PosTerminalStats>(() => {
    const total = terminals.length;

    const active = terminals.filter(
      (terminal) => terminal.is_active,
    ).length;

    return {
      total,
      active,
      inactive: total - active,
    };
  }, [terminals]);

  const filteredTerminals = useMemo(() => {
    const searchValue = filters.search.trim().toLocaleLowerCase();

    return terminals.filter((terminal) => {
      const matchesSearch =
        !searchValue ||
        terminal.terminal_name.toLocaleLowerCase().includes(searchValue) ||
        terminal.terminal_code.toLocaleLowerCase().includes(searchValue) ||
        (terminal.device_serial ?? "")
          .toLocaleLowerCase()
          .includes(searchValue) ||
        (terminal.branch?.branch_name ?? "")
          .toLocaleLowerCase()
          .includes(searchValue);

      const matchesBranch =
        filters.branch_id === "all" ||
        String(terminal.branch_id) === filters.branch_id;

      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "active" && terminal.is_active) ||
        (filters.status === "inactive" && !terminal.is_active);

      return matchesSearch && matchesBranch && matchesStatus;
    });
  }, [terminals, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTerminals.length / filters.per_page),
  );

  const currentPage = Math.min(filters.page, totalPages);

  const paginatedTerminals = useMemo(() => {
    const start = (currentPage - 1) * filters.per_page;

    return filteredTerminals.slice(
      start,
      start + filters.per_page,
    );
  }, [filteredTerminals, currentPage, filters.per_page]);

  const updateFilters = useCallback(
    (updates: Partial<PosTerminalFilters>) => {
      setFilters((current) => ({
        ...current,
        ...updates,
        page: updates.page ?? 1,
      }));
    },
    [],
  );

  const createTerminal = useCallback(
    async (payload: PosTerminalPayload) => {
      try {
        setSubmitting(true);
        const response = await posTerminalService.create(payload);
        await refresh();
        return response;
      } finally {
        setSubmitting(false);
      }
    },
    [refresh],
  );

  const updateTerminal = useCallback(
    async (terminalId: number, payload: PosTerminalPayload) => {
      try {
        setSubmitting(true);

        const response = await posTerminalService.update(
          terminalId,
          payload,
        );

        await refresh();
        return response;
      } finally {
        setSubmitting(false);
      }
    },
    [refresh],
  );

  const deleteTerminal = useCallback(
    async (terminalId: number) => {
      try {
        setSubmitting(true);

        const response =
          await posTerminalService.delete(terminalId);

        await refresh();
        return response;
      } finally {
        setSubmitting(false);
      }
    },
    [refresh],
  );

  const toggleTerminalStatus = useCallback(
    async (terminalId: number) => {
      try {
        setSubmitting(true);

        const response =
          await posTerminalService.toggleStatus(terminalId);

        await refresh();
        return response;
      } finally {
        setSubmitting(false);
      }
    },
    [refresh],
  );

  const getTerminal = useCallback(async (terminalId: number) => {
    return posTerminalService.getById(terminalId);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  return {
    terminals,
    branches,
    cashRegisters,
    cashRegistersLoading,
    cashRegistersError,
    loadCashRegisters,

    filters,
    stats,
    filteredTerminals,
    paginatedTerminals,

    pagination: {
      current_page: currentPage,
      last_page: totalPages,
      per_page: filters.per_page,
      total: filteredTerminals.length,
    },

    loading,
    submitting,
    error,

    updateFilters,
    resetFilters,
    refresh,

    createTerminal,
    updateTerminal,
    deleteTerminal,
    toggleTerminalStatus,
    getTerminal,
  };
}
