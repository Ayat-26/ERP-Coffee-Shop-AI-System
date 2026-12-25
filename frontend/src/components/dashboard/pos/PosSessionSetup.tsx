"use client";

import { useState } from "react";

import type { PosTerminal } from "@/types/pos";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

interface PosSessionSetupProps {
  terminals: PosTerminal[];
  loading: boolean;
  onSubmit: (terminalId: number, openingCash: number) => Promise<void>;
}

export default function PosSessionSetup({
  terminals,
  loading,
  onSubmit,
}: PosSessionSetupProps) {
  const [terminalId, setTerminalId] = useState("");
  const [openingCash, setOpeningCash] = useState("0");
  const [error, setError] = useState("");

  const terminalOptions = terminals
    .filter((terminal) => terminal.is_active)
    .map((terminal) => ({
      label: `${terminal.terminal_name} (${terminal.terminal_code})`,
      value: String(terminal.terminal_id),
    }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const selectedTerminalId = Number(terminalId);
    const cash = Number(openingCash);

    if (!selectedTerminalId) {
      setError("يرجى اختيار جهاز نقطة البيع.");
      return;
    }

    if (!Number.isFinite(cash) || cash < 0) {
      setError("يرجى إدخال رصيد افتتاحي صحيح.");
      return;
    }

    try {
      await onSubmit(selectedTerminalId, cash);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر فتح جلسة نقطة البيع."
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6">
        

        <h2 className="text-lg font-bold text-gray-900">
          فتح جلسة نقطة البيع
        </h2>

        <p className="mt-1 text-sm leading-6 text-gray-500">
          اختر جهاز نقطة البيع الذي ستعمل عليه، ثم أدخل المبلغ النقدي
          الموجود في درج الصندوق عند بداية الجلسة.
        </p>
      </div>

      {terminals.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          لا توجد أجهزة نقطة بيع مسجلة أو متاحة لحسابك.
          يرجى تسجيل جهاز نقطة بيع وتفعيل صلاحية الوصول إليه أولاً.
        </div>
      ) : terminalOptions.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          لا توجد أجهزة نقطة بيع نشطة.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              جهاز نقطة البيع
            </label>

            <Select
              options={terminalOptions}
              value={terminalId}
              onChange={(event) => setTerminalId(event.target.value)}
              placeholder="اختر جهاز نقطة البيع"
            />
          </div>

          <Input
            label="الرصيد النقدي الافتتاحي"
            type="number"
            min="0"
            step="0.0001"
            value={openingCash}
            onChange={(event) => setOpeningCash(event.target.value)}
            placeholder="0.00"
          />

          <div className="rounded-lg bg-gray-50 px-4 py-3">
            <p className="text-xs leading-5 text-gray-500">
              هذا المبلغ يمثل النقدية الموجودة فعلياً في درج الصندوق
              عند فتح الجلسة، وليس قيمة مبيعات سابقة.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex justify-start">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
            >
              {loading ? "جارٍ فتح الجلسة..." : "فتح الجلسة"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
