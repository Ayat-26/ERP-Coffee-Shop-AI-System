
"use client";

import { useCallback, useEffect, useState } from "react";

import { ingredientsService } from "@/services/ingredients.service";

import type {
  Ingredient,
  IngredientFilters,
  IngredientPayload,
  IngredientPagination,
  IngredientStats,
} from "@/types/ingredient";

const initialFilters: IngredientFilters = {
  search: "",
  status: "all",
  page: 1,
  per_page: 10,
};

const initialPagination: IngredientPagination = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
};

const initialStats: IngredientStats = {
  total: 0,
  active: 0,
  inactive: 0,
};

export function useIngredients() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  const [pagination, setPagination] =
    useState<IngredientPagination>(initialPagination);

  const [stats, setStats] =
    useState<IngredientStats>(initialStats);

  const [filters, setFilters] =
    useState<IngredientFilters>(initialFilters);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * جلب المكونات والإحصائيات.
   */
  const fetchIngredients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await ingredientsService.getAll(filters);

      setIngredients(response.data.items ?? []);
      setPagination(response.data.pagination ?? initialPagination);
      setStats(response.data.stats ?? initialStats);
    } catch (err) {
      console.error("Error fetching ingredients:", err);

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل المكونات."
      );

      setIngredients([]);
      setPagination(initialPagination);
      setStats(initialStats);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  /**
   * إعادة تحميل البيانات عند تغيير عوامل التصفية.
   */
  useEffect(() => {
    void fetchIngredients();
  }, [fetchIngredients]);

  /**
   * إضافة مكون جديد.
   */
  const createIngredient = useCallback(
    async (payload: IngredientPayload) => {
      try {
        setSubmitting(true);
        setError(null);

        await ingredientsService.create(payload);

        await fetchIngredients();
      } catch (err) {
        console.error("Error creating ingredient:", err);

        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء إضافة المكون.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchIngredients]
  );

  /**
   * تعديل مكون.
   */
  const updateIngredient = useCallback(
    async (
      id: number,
      payload: Partial<IngredientPayload>
    ) => {
      try {
        setSubmitting(true);
        setError(null);

        await ingredientsService.update(id, payload);

        await fetchIngredients();
      } catch (err) {
        console.error("Error updating ingredient:", err);

        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء تعديل المكون.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchIngredients]
  );

  /**
   * حذف مكون.
   */
  const deleteIngredient = useCallback(
    async (id: number) => {
      try {
        setSubmitting(true);
        setError(null);

        await ingredientsService.delete(id);

        await fetchIngredients();
      } catch (err) {
        console.error("Error deleting ingredient:", err);

        const message =
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء حذف المكون.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchIngredients]
  );

  /**
   * تفعيل أو إيقاف مكون.
   */
  const toggleIngredientStatus = useCallback(
    async (ingredient: Ingredient) => {
      await updateIngredient(ingredient.ingredient_id, {
        is_active: !ingredient.is_active,
      });
    },
    [updateIngredient]
  );

  /**
   * تحديث عوامل البحث والتصفية.
   */
  const updateFilters = useCallback(
    (newFilters: Partial<IngredientFilters>) => {
      setFilters((current) => ({
        ...current,
        ...newFilters,
        page:
          newFilters.page !== undefined
            ? newFilters.page
            : 1,
      }));
    },
    []
  );

  /**
   * الانتقال إلى صفحة معينة.
   */
  const changePage = useCallback((page: number) => {
    setFilters((current) => ({
      ...current,
      page,
    }));
  }, []);

  /**
   * إعادة ضبط عوامل التصفية.
   */
  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  return {
    ingredients,
    pagination,
    stats,

    filters,
    setFilters,
    updateFilters,
    changePage,
    resetFilters,

    loading,
    submitting,
    error,

    fetchIngredients,
    refetch: fetchIngredients,

    createIngredient,
    updateIngredient,
    deleteIngredient,
    toggleIngredientStatus,
  };
}
