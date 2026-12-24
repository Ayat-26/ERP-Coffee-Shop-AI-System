
export interface Addon {
  addon_id: number;
  company_id: number;
  addon_name: string;
  price: number | string;
  is_active: boolean;
  products_count?: number;
}

export interface AddonStats {
  total: number;
  active: number;
  inactive: number;
}

export interface AddonPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface AddonsData {
  items: Addon[];
  pagination: AddonPagination;
  stats: AddonStats;
}

export interface AddonsResponse {
  status: string;
  message: string;
  data: AddonsData;
}

export interface AddonResponse {
  status: string;
  message: string;
  data: Addon;
}

export interface AddonPayload {
  addon_name: string;
  price: number;
  is_active: boolean;
}

export interface AddonFilters {
  search?: string;
  status?: "all" | "active" | "inactive";
  page?: number;
  per_page?: number;
}

export interface DeleteAddonResponse {
  status: string;
  message: string;
}
