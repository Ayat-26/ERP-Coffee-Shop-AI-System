export type ModifierType =
  | "OPTION"
  | "ADDON"
  | "SIZE"
  | "MILK"
  | "SUGAR";

export interface ProductModifierOption {
  option_id: number;
  modifier_id: number;
  option_name: string;
  price_delta: number | string;
  is_default: boolean;
}

export interface ProductModifier {
  modifier_id: number;
  company_id: number;
  modifier_name: string;
  modifier_type: ModifierType;
  is_required: boolean;
  is_active: boolean;
  options_count?: number;
  products_count?: number;
  options?: ProductModifierOption[];
}

export interface ProductModifierStats {
  total: number;
  active: number;
  inactive: number;
  required: number;
}

export interface ProductModifierPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ProductModifiersData {
  items: ProductModifier[];
  pagination: ProductModifierPagination;
  stats: ProductModifierStats;
}

export interface ProductModifiersResponse {
  status: string;
  message: string;
  data: ProductModifiersData;
}

export interface ProductModifierResponse {
  status: string;
  message: string;
  data: ProductModifier;
}

export interface ProductModifierPayload {
  modifier_name: string;
  modifier_type: ModifierType;
  is_required: boolean;
  is_active: boolean;
  options?: ProductModifierOptionPayload[];
}

export interface ProductModifierUpdatePayload {
  modifier_name: string;
  modifier_type: ModifierType;
  is_required: boolean;
  is_active: boolean;
}

export interface ProductModifierOptionPayload {
  option_name: string;
  price_delta: number;
  is_default: boolean;
}

export interface ProductModifierFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  page?: number;
  per_page?: number;
}

export interface ProductModifierOptionResponse {
  status: string;
  message: string;
  data: ProductModifierOption;
}

export interface DeleteProductModifierResponse {
  status: string;
  message: string;
}