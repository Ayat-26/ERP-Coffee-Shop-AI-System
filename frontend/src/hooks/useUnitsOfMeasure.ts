
"use client";

import { useCallback, useEffect, useState } from "react";

import { unitsOfMeasureService } from "@/services/units-of-measure.service";
import type { IngredientUnit } from "@/types/ingredient";

export function useUnitsOfMeasure() {
  const [units, setUnits] = useState<IngredientUnit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * تحميل وحدات القياس.
   */
  const fetchUnits = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await unitsOfMeasureService.getAll();

      setUnits(response.data ?? []);
    } catch (err) {
      console.error("Error fetching units of measure:", err);

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل وحدات القياس."
      );

      setUnits([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUnits();
  }, [fetchUnits]);

  return {
    units,
    loading,
    error,
    refetch: fetchUnits,
  };
}
