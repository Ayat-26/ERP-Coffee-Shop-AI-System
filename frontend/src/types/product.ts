
export type ProductKind =
  | "SELLABLE"
  | "SEMI_FINISHED"
  | "RAW_MATERIAL"
  | "SERVICE";

export interface ProductCategory {
  category_id: number;
  category_name: string;
}

export interface ProductCategoryOption {
  category_id: number;
  category_name: string;
}

export interface Product {
  product_id: number;
  company_id: number;
  category_id: number | null;
  product_code: string;
  product_name: string;
  description: string | null;
  product_kind: ProductKind;
  is_active: boolean;
  image: string | null;
  image_url: string | null;
  created_at?: string;
  category?: ProductCategory | null;
  variants_count?: number;
}

export interface ProductStats {
  total: number;
  active: number;
  inactive: number;
  sellable: number;
  semi_finished: number;
  raw_material: number;
  service: number;
}

export interface ProductPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ProductsData {
  items: Product[];
  pagination: ProductPagination;
  stats: ProductStats;
}

export interface ProductsResponse {
  status: string;
  message: string;
  data: ProductsData;
}

export interface ProductResponse {
  status: string;
  message: string;
  data: Product;
}

export interface ProductCategoriesResponse {
  status: string;
  message: string;
  data: ProductCategoryOption[];
}

export interface ProductPayload {
  category_id: number | null;
  product_code: string;
  product_name: string;
  description: string | null;
  product_kind: ProductKind;
  is_active: boolean;
  image?: File | null;
}

export interface ProductFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  product_kind?: "all" | ProductKind;
  category_id?: number | "all";
  page?: number;
  per_page?: number;
}

export interface DeleteProductResponse {
  status: string;
  message: string;
}
