
/**
 * كيان مرتبط بأمر الإنتاج.
 * بعض الحقول اختيارية لأن شكل العلاقات قد يختلف حسب الاستجابة.
 */
export interface ProductionRelatedEntity {
  [key: string]: unknown;
  branch_id?: number;
  branch_name?: string;
  name?: string;
  warehouse_id?: number;
  warehouse_name?: string;
  recipe_id?: number;
  recipe_name?: string;
  product_name?: string;
  ingredient_id?: number;
  ingredient_name?: string;
  user_id?: number;
  full_name?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  variant?: {
    product?: ProductionRelatedEntity | null;
  } | null;
  stockUnit?: ProductionRelatedEntity | null;
  stock_unit?: ProductionRelatedEntity | null;
}

/**
 * المواد الخام المرتبطة بأمر الإنتاج.
 */
export interface ProductionWorkOrderConsumption {
  consumption_id?: number;
  ingredient_id: number;
  quantity_planned: number | string;
  quantity_actual: number | string;
  ingredient?: ProductionRelatedEntity | null;
}

/**
 * أمر الإنتاج.
 */
export interface ProductionWorkOrder {
  work_order_id: number;
  company_id: number;
  branch_id: number;
  work_order_no: string;
  recipe_id: number;
  planned_quantity: number | string;
  actual_quantity: number | string | null;
  source_warehouse_id: number;
  output_warehouse_id: number;
  status: string;
  planned_start: string | null;
  completed_at: string | null;
  created_by: number | null;
  approved_by: number | null;

  branch?: ProductionRelatedEntity | null;
  recipe?: ProductionRelatedEntity | null;
  sourceWarehouse?: ProductionRelatedEntity | null;
  outputWarehouse?: ProductionRelatedEntity | null;
  creator?: ProductionRelatedEntity | null;
  approver?: ProductionRelatedEntity | null;
  consumptions?: ProductionWorkOrderConsumption[];
}

export interface ProductionRecipe {
  recipe_id: number;
  recipe_version: number;
  variant_id: number;
  product_name: string | null;
  output_quantity: number;
  output_unit: string | null;
}

export interface ProductionSummary {
  production_quantity: number;
  production_factor: number;
}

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

export interface ProductionPreviewData {
  recipe: ProductionRecipe;
  production: ProductionSummary;
  ingredients: ProductionIngredient[];
}

export interface ProductionPreviewResponse {
  status: "success";
  message: string;
  data: ProductionPreviewData;
}

export interface ProductionWorkOrdersPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface ProductionWorkOrdersResponse {
  message: string;
  data: ProductionWorkOrdersPagination & {
    data: ProductionWorkOrder[];
  };
}

export interface ProductionPreviewPayload {
  variant_id: number;
  production_quantity: number;
  recipe_id?: number;
}

export interface ProductionWorkOrderPayload {
  branch_id: number;
  recipe_id: number;
  planned_quantity: number;
  actual_quantity: number;
  source_warehouse_id: number;
  output_warehouse_id: number;
  planned_start: string;
}

export interface ProductionWorkOrderResponse {
  message: string;
  data: ProductionWorkOrder;
}
