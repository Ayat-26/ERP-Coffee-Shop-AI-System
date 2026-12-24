
/**
 * بيانات الوصفة المستخدمة في معاينة الإنتاج.
 */
export interface ProductionRecipe {
  recipe_id: number;
  recipe_version: number;
  variant_id: number;
  product_name: string | null;
  output_quantity: number;
  output_unit: string | null;
}

/**
 * بيانات عملية الإنتاج المحسوبة.
 */
export interface ProductionSummary {
  production_quantity: number;
  production_factor: number;
}

/**
 * احتياجات كل مكون من مكونات الوصفة.
 */
export interface ProductionIngredient {
  recipe_ingredient_id: number;
  ingredient_id: number;
  ingredient_name: string | null;

  quantity_required: number;
  wastage_percent: number;
  wastage_quantity: number;
  total_quantity: number;

  uom_id: number;
  unit_name: string | null;

  stock_uom_id: number | null;
  stock_unit_name: string | null;
}

/**
 * البيانات الناتجة عن معاينة الإنتاج.
 */
export interface ProductionPreviewData {
  recipe: ProductionRecipe;
  production: ProductionSummary;
  ingredients: ProductionIngredient[];
}

/**
 * استجابة API لمعاينة الإنتاج.
 */
export interface ProductionPreviewResponse {
  status: "success";
  message: string;
  data: ProductionPreviewData;
}

/**
 * البيانات المرسلة إلى API لمعاينة الإنتاج.
 */
export interface ProductionPreviewPayload {
  variant_id: number;
  production_quantity: number;
  recipe_id?: number;
}
