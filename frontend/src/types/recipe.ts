
export interface RecipeProduct {
  product_id: number;
  product_code: string;
  product_name: string;
}

export interface RecipeVariant {
  variant_id: number;
  product_id: number;
  variant_name: string;
  sku: string | null;
  barcode: string | null;
  is_active: boolean;
  product?: RecipeProduct | null;
}

export interface RecipeIngredientItem {
  recipe_ingredient_id?: number;
  recipe_id?: number;
  ingredient_id: number;
  quantity_required: number | string;
  uom_id: number;
  wastage_percent: number | string;
  ingredient?: {
    ingredient_id: number;
    ingredient_code: string;
    ingredient_name: string;
  } | null;
  unit?: {
    uom_id: number;
    uom_name: string;
    abbreviation: string | null;
    uom_type: "WEIGHT" | "VOLUME" | "COUNT" | "OTHER";
  } | null;
}

export interface Recipe {
  recipe_id: number;
  variant_id: number;
  recipe_version: number;
  output_quantity: number | string;
  output_uom_id: number;
  effective_from: string;
  effective_to: string | null;
  is_active: boolean;
  variant?: RecipeVariant | null;
  output_unit?: {
    uom_id: number;
    uom_name: string;
    abbreviation: string | null;
    uom_type: "WEIGHT" | "VOLUME" | "COUNT" | "OTHER";
  } | null;
  ingredients?: RecipeIngredientItem[];
}

export interface RecipeStats {
  total: number;
  active: number;
  inactive: number;
}

export interface RecipePagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface RecipesData {
  items: Recipe[];
  pagination: RecipePagination;
  stats: RecipeStats;
}

export interface RecipesResponse {
  status: string;
  message: string;
  data: RecipesData;
}

export interface RecipeResponse {
  status: string;
  message: string;
  data: Recipe;
}

export interface RecipeIngredientPayload {
  ingredient_id: number;
  quantity_required: number;
  uom_id: number;
  wastage_percent: number;
}

export interface RecipePayload {
  variant_id: number;
  recipe_version: number;
  output_quantity: number;
  output_uom_id: number;
  effective_from: string;
  effective_to: string | null;
  is_active: boolean;
  ingredients: RecipeIngredientPayload[];
}

export interface RecipeFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  variant_id?: number;
  page?: number;
  per_page?: number;
}

export interface DeleteRecipeResponse {
  status: string;
  message: string;
}
