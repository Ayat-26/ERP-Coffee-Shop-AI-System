
export interface ProductVariant {
  variant_id: number;
  product_id: number;
  variant_name: string;
  sku: string | null;
  barcode: string | null;
  is_active: boolean;
}

export interface ProductVariantPayload {
  variant_name: string;
  sku: string | null;
  barcode: string | null;
  is_active: boolean;
}

export interface ProductVariantPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ProductVariantsData {
  items: ProductVariant[];
  pagination: ProductVariantPagination;
}

export interface ProductVariantsResponse {
  status: string;
  message: string;
  data: ProductVariantsData;
}

export interface ProductVariantResponse {
  status: string;
  message: string;
  data: ProductVariant;
}

export interface ProductVariantDeleteResponse {
  status: string;
  message: string;
}

export interface ProductVariantFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  page?: number;
  per_page?: number;
}
