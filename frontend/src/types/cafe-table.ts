export type CafeTableStatus =
  | "AVAILABLE"
  | "OCCUPIED"
  | "RESERVED"
  | "OUT_OF_SERVICE";

export interface CafeTableBranch {
  branch_id: number;
  branch_name: string;
  branch_code: string;
}

export interface CafeTable {
  table_id: number;
  branch_id: number;
  table_code: string;
  capacity: number;
  status: CafeTableStatus;
  orders_count: number;
  branch?: CafeTableBranch;
}

export interface CafeTableStats {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
  out_of_service: number;
}

export interface CafeTablePagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface CafeTablesData {
  items: CafeTable[];
  pagination: CafeTablePagination;
  stats: CafeTableStats;
}

export interface CafeTablesResponse {
  status: "success";
  message: string;
  data: CafeTablesData;
}

export interface CafeTableResponse {
  status: "success";
  message: string;
  data: CafeTable;
}

export interface CafeTableDeleteResponse {
  status: "success";
  message: string;
}

export interface CafeTablePayload {
  branch_id: number;
  table_code: string;
  capacity: number;
  status: CafeTableStatus;
}

export interface CafeTableFilters {
  search: string;
  branch_id: string;
  status: CafeTableStatus | "";
  page: number;
  per_page: number;
}