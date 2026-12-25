"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { posTerminalService } from "@/services/pos-terminal.service";
import { posSessionService } from "@/services/pos-session.service";

import type {
  PosSession,
  PosTerminal,
} from "@/types/pos";

interface OpenSessionPayload {
  terminal_id: number;
  opening_cash: number;
  shift_id?: number | null;
}

export function usePosSession() {
  const [terminals, setTerminals] = useState<PosTerminal[]>([]);
  const [sessions, setSessions] = useState<PosSession[]>([]);

  const [selectedTerminalId, setSelectedTerminalId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // يمنع إرسال أكثر من طلب فتح أو إغلاق في الوقت نفسه.
  const requestLockRef = useRef(false);

  const currentSession = useMemo(
    () =>
      sessions.find(
        (session) =>
          session.status === "OPEN" &&
          session.terminal_id === selectedTerminalId
      ) ?? null,
    [sessions, selectedTerminalId]
  );

  const currentTerminal = useMemo(
    () =>
      terminals.find(
        (terminal) => terminal.terminal_id === selectedTerminalId
      ) ?? null,
    [terminals, selectedTerminalId]
  );

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [terminalResponse, sessionResponse] = await Promise.all([
        posTerminalService.getAll(),
        posSessionService.getAll({
          status: "OPEN",
          per_page: 100,
        }),
      ]);

      const availableTerminals =
        terminalResponse.data?.data?.filter(
          (terminal) => terminal.is_active
        ) ?? [];

      const openSessions = sessionResponse.data?.data ?? [];

      setTerminals(availableTerminals);
      setSessions(openSessions);

      setSelectedTerminalId((currentId) => {
        // الاحتفاظ بالجهاز المختار إذا كان ما زال متاحاً.
        if (
          currentId !== null &&
          availableTerminals.some(
            (terminal) => terminal.terminal_id === currentId
          )
        ) {
          return currentId;
        }

        // اختيار جهاز لديه جلسة مفتوحة.
        const terminalWithOpenSession = openSessions.find(
          (session) =>
            availableTerminals.some(
              (terminal) =>
                terminal.terminal_id === session.terminal_id
            )
        );

        return (
          terminalWithOpenSession?.terminal_id ??
          availableTerminals[0]?.terminal_id ??
          null
        );
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل أجهزة وجلسات نقطة البيع."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const openSession = useCallback(
    async (payload: OpenSessionPayload) => {
      if (requestLockRef.current) return;

      if (!payload.terminal_id) {
        throw new Error("يرجى اختيار جهاز نقطة البيع.");
      }

      if (
        !Number.isFinite(payload.opening_cash) ||
        payload.opening_cash < 0
      ) {
        throw new Error("يرجى إدخال مبلغ النقدية الافتتاحية بشكل صحيح.");
      }

      // لا تسمح بفتح جلسة ثانية على الجهاز نفسه.
      const terminalHasOpenSession = sessions.some(
        (session) =>
          session.status === "OPEN" &&
          session.terminal_id === payload.terminal_id
      );

      if (terminalHasOpenSession) {
        throw new Error("يوجد بالفعل جلسة مفتوحة على هذا الجهاز.");
      }

      requestLockRef.current = true;

      try {
        setSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        await posSessionService.create(payload);

        setSelectedTerminalId(payload.terminal_id);

        setSuccessMessage("تم فتح جلسة نقطة البيع بنجاح.");

        await fetchData();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "تعذر فتح جلسة نقطة البيع.";

        setError(message);
        setSuccessMessage(null);

        throw err;
      } finally {
        requestLockRef.current = false;
        setSubmitting(false);
      }
    },
    [fetchData, sessions]
  );

  const closeSession = useCallback(
    async (closingCash: number) => {
      if (requestLockRef.current) return;

      if (!currentSession) {
        throw new Error("لا توجد جلسة مفتوحة لإغلاقها.");
      }

      if (
        !Number.isFinite(closingCash) ||
        closingCash < 0
      ) {
        throw new Error("يرجى إدخال النقدية الفعلية بشكل صحيح.");
      }

      requestLockRef.current = true;

      try {
        setSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        await posSessionService.close(
          currentSession.session_id,
          {
            closing_cash: closingCash,
          }
        );

        setSuccessMessage("تم إغلاق جلسة نقطة البيع بنجاح.");

        // إعادة تحميل الجلسات المفتوحة بعد نجاح الإغلاق.
        await fetchData();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "تعذر إغلاق جلسة نقطة البيع.";

        setError(message);
        setSuccessMessage(null);

        throw err;
      } finally {
        requestLockRef.current = false;
        setSubmitting(false);
      }
    },
    [currentSession, fetchData]
  );

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  return {
    terminals,
    sessions,
    selectedTerminalId,
    setSelectedTerminalId,

    currentSession,
    currentTerminal,

    loading,
    submitting,
    error,
    successMessage,

    refresh: fetchData,
    clearMessages,

    openSession,
    closeSession,
  };
}