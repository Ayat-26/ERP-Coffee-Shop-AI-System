import type {
  PosTerminal,
  LaravelPagination,
} from "@/types/pos";

export type PosTerminalStatusFilter =
  | "all"
  | "active"
  | "inactive";

export interface PosTerminalFormValues {
  branch_id: string;
  cash_register_id: string;
  terminal_code: string;
  terminal_name: string;
  device_serial: string;
  is_active: boolean;
}

export interface PosTerminalPayload {
  branch_id: number;
  cash_register_id: number;
  terminal_code: string;
  terminal_name: string;
  device_serial: string | null;
  is_active: boolean;
}

export interface PosTerminalFilters {
  search: string;
  branch_id: string;
  status: PosTerminalStatusFilter;
  page: number;
  per_page: number;
}

export interface PosTerminalStats {
  total: number;
  active: number;
  inactive: number;
}

export interface PosTerminalApiResponse {
  message: string;
  data: PosTerminal;
}

export interface PosTerminalListResponse {
  message: string;
  data: LaravelPagination<PosTerminal>;
  stats?: PosTerminalStats;
}

export interface PosTerminalDeleteResponse {
  message: string;
}

export interface CashRegisterOption {
  cash_register_id: number;
  register_code: string;
  register_name: string;
  branch_id: number;
}

export interface CashRegistersResponse {
  message: string;
  data: CashRegisterOption[];
}