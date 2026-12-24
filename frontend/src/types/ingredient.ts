
/**
 * وحدة القياس المرتبطة بالمكون.
 */
export interface IngredientUnit {
  uom_id: number;
  uom_name: string;
  abbreviation: string | null;
  uom_type: "WEIGHT" | "VOLUME" | "COUNT" | "OTHER";
}

/**
 * بيانات المكون.
 */
export interface Ingredient {
  ingredient_id: number;
  company_id: number;
  ingredient_code: string;
  ingredient_name: string;
  stock_uom_id: number;
  minimum_quantity: number | string;
  is_active: boolean;

  // وحدة قياس المخزون المرتبطة بالمكون
  stockUnit?: IngredientUnit | null;
}

/**
 * إحصائيات المكونات.
 */
export interface IngredientStats {
  total: number;
  active: number;
  inactive: number;
}

/**
 * بيانات ترقيم صفحات المكونات.
 */
export interface IngredientPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

/**
 * بيانات قائمة المكونات.
 */
export interface IngredientsData {
  items: Ingredient[];
  pagination: IngredientPagination;
  stats: IngredientStats;
}

/**
 * استجابة قائمة المكونات.
 */
export interface IngredientsResponse {
  status: string;
  message: string;
  data: IngredientsData;
}

/**
 * استجابة مكون واحد.
 */
export interface IngredientResponse {
  status: string;
  message: string;
  data: Ingredient;
}

/**
 * البيانات المرسلة عند إنشاء أو تحديث مكون.
 */
export interface IngredientPayload {
  ingredient_code: string;
  ingredient_name: string;
  stock_uom_id: number;
  minimum_quantity: number;
  is_active: boolean;
}

/**
 * فلاتر قائمة المكونات.
 */
export interface IngredientFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  page?: number;
  per_page?: number;
}

/**
 * استجابة حذف المكون.
 */
export interface DeleteIngredientResponse {
  status: string;
  message: string;
}
