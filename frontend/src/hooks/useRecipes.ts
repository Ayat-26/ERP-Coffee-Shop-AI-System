
"use client";

import { useCallback, useEffect, useState } from "react";

import { recipesService } from "@/services/recipes.service";

import type {
  Recipe,
  RecipeFilters,
  RecipePagination,
  RecipePayload,
  RecipeStats,
} from "@/types/recipe";

const initialFilters: RecipeFilters = {
  search: "",
  status: "all",
  page: 1,
  per_page: 10,
};

const initialPagination: RecipePagination = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
};

const initialStats: RecipeStats = {
  total: 0,
  active: 0,
  inactive: 0,
};

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [pagination, setPagination] =
    useState<RecipePagination>(initialPagination);
  const [stats, setStats] = useState<RecipeStats>(initialStats);

  const [filters, setFilters] =
    useState<RecipeFilters>(initialFilters);

  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * جلب الوصفات من الخادم.
   */
  const fetchRecipes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await recipesService.getAll(filters);

      setRecipes(response.data.items ?? []);
      setPagination(response.data.pagination ?? initialPagination);
      setStats(response.data.stats ?? initialStats);
    } catch (err) {
      console.error("Error fetching recipes:", err);

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تحميل الوصفات."
      );

      setRecipes([]);
      setPagination(initialPagination);
      setStats(initialStats);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchRecipes();
  }, [fetchRecipes]);

  /**
   * إنشاء وصفة جديدة.
   */
  const createRecipe = useCallback(
    async (payload: RecipePayload) => {
      try {
        setSubmitting(true);
        setError(null);

        await recipesService.create(payload);
        await fetchRecipes();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "تعذر إنشاء الوصفة.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchRecipes]
  );

  /**
   * تحديث وصفة.
   */
  const updateRecipe = useCallback(
    async (id: number, payload: Partial<RecipePayload>) => {
      try {
        setSubmitting(true);
        setError(null);

        await recipesService.update(id, payload);
        await fetchRecipes();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "تعذر تحديث الوصفة.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchRecipes]
  );

  /**
   * حذف وصفة.
   */
  const deleteRecipe = useCallback(
    async (id: number) => {
      try {
        setSubmitting(true);
        setError(null);

        await recipesService.delete(id);
        await fetchRecipes();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "تعذر حذف الوصفة.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchRecipes]
  );

  /**
   * تفعيل وصفة.
   */
  const activateRecipe = useCallback(
    async (id: number) => {
      try {
        setSubmitting(true);
        setError(null);

        await recipesService.activate(id);
        await fetchRecipes();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "تعذر تفعيل الوصفة.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchRecipes]
  );

  /**
   * إيقاف وصفة.
   */
  const deactivateRecipe = useCallback(
    async (id: number) => {
      try {
        setSubmitting(true);
        setError(null);

        await recipesService.deactivate(id);
        await fetchRecipes();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "تعذر إيقاف الوصفة.";

        setError(message);
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchRecipes]
  );

  /**
   * تغيير حالة الوصفة تلقائيًا.
   */
  const toggleRecipeStatus = useCallback(
    async (recipe: Recipe) => {
      if (recipe.is_active) {
        await deactivateRecipe(recipe.recipe_id);
      } else {
        await activateRecipe(recipe.recipe_id);
      }
    },
    [activateRecipe, deactivateRecipe]
  );

  /**
   * تحديث عوامل البحث والتصفية.
   */
  const updateFilters = useCallback(
    (newFilters: Partial<RecipeFilters>) => {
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
   * الانتقال بين صفحات النتائج.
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
    setFilters({ ...initialFilters });
  }, []);

  return {
    recipes,
    pagination,
    stats,
    filters,
    setFilters,

    loading,
    submitting,
    error,

    fetchRecipes,
    refetch: fetchRecipes,

    createRecipe,
    updateRecipe,
    deleteRecipe,

    activateRecipe,
    deactivateRecipe,
    toggleRecipeStatus,

    updateFilters,
    changePage,
    resetFilters,
  };
}
