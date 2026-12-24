
export interface CategoryParent {
  category_id: number;
  category_name: string;
}

export interface ProductCategory {
  category_id: number;
  company_id: number;
  parent_category_id: number | null;
  category_name: string;
  is_active: boolean;
  children_count: number;
  parent?: CategoryParent | null;
}

export interface CategoryStats {
  total: number;
  active: number;
  inactive: number;
  main: number;
  sub: number;
}

export interface CategoryPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface CategoriesData {
  items: ProductCategory[];
  pagination: CategoryPagination;
  stats: CategoryStats;
}

export interface CategoriesResponse {
  status: string;
  message: string;
  data: CategoriesData;
}

export interface CategoryResponse {
  status: string;
  message: string;
  data: ProductCategory;
}

export interface CategoryListResponse {
  status: string;
  message: string;
  data: CategoryParent[];
}

export interface CategoryPayload {
  category_name: string;
  parent_category_id: number | null;
  is_active: boolean;
}

export interface CategoryFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  parent?: "all" | "main" | "sub";
  page?: number;
  per_page?: number;
}

export interface DeleteCategoryResponse {
  status: string;
  message: string;
}
