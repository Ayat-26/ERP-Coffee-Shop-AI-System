
export type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SEATED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export interface ReservationBranch {
  branch_id: number;
  branch_name: string;
  branch_code: string;
}

export interface ReservationTable {
  table_id: number;
  branch_id: number;
  table_code: string;
  capacity: number;
}

export interface ReservationCustomer {
  customer_id: number;
  full_name: string;
  phone: string | null;
  email: string | null;
}

export interface ReservationCustomerOption {
  customer_id: number;
  customer_no: string;
  full_name: string;
  phone: string | null;
}

export interface ReservationCustomersData {
  items: ReservationCustomerOption[];
  pagination: ReservationPagination;
}

export interface ReservationCustomersResponse {
  status: "success";
  message: string;
  data: ReservationCustomersData;
}

export interface Reservation {
  reservation_id: number;
  branch_id: number;
  table_id: number;
  customer_id: number;
  start_at: string;
  end_at: string;
  guests_count: number;
  status: ReservationStatus;
  branch?: ReservationBranch;
  table?: ReservationTable;
  customer?: ReservationCustomer;
}

export interface ReservationStats {
  total: number;
  pending: number;
  confirmed: number;
  seated: number;
  completed: number;
  cancelled: number;
  no_show: number;
}

export interface ReservationPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ReservationsData {
  items: Reservation[];
  pagination: ReservationPagination;
  stats: ReservationStats;
}

export interface ReservationsResponse {
  status: "success";
  message: string;
  data: ReservationsData;
}

export interface ReservationResponse {
  status: "success";
  message: string;
  data: Reservation;
}

export interface ReservationDeleteResponse {
  status: "success";
  message: string;
}

export interface ReservationPayload {
  branch_id: number;
  table_id: number;
  customer_id: number;
  start_at: string;
  end_at: string;
  guests_count: number;
  status?: ReservationStatus;
}

export interface ReservationFilters {
  search: string;
  branch_id: string;
  status: ReservationStatus | "";
  date_from: string;
  date_to: string;
  page: number;
  per_page: number;
}
