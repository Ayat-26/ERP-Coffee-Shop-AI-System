export type DeliveryStatus =
  | "PENDING"
  | "ASSIGNED"
  | "PICKED_UP"
  | "ON_THE_WAY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED";

export type DeliveryVehicleType =
  | "MOTORCYCLE"
  | "CAR"
  | "BICYCLE"
  | "OTHER";

export interface DeliveryBranch {
  branch_id: number;
  branch_name: string;
  branch_code?: string;
}

export interface DeliveryCustomer {
  customer_id: number;
  full_name: string;
  phone: string | null;
}

export interface DeliveryOrder {
  order_id: number;
  order_no: string;
  ordered_at?: string;
  total_amount?: number | string;
  currency_code?: string;
  customer?: DeliveryCustomer;
  branch?: DeliveryBranch;
}

export interface DeliveryAddress {
  address_id: number;
  customer_id?: number;
  label: string | null;
  address_text: string;
  city: string | null;
  landmark: string | null;
  is_default: boolean;
}

export interface DeliveryPersonnel {
  delivery_person_id: number;
  full_name: string;
  phone: string | null;
  vehicle_type: string | null;
  vehicle_plate: string | null;
  is_active: boolean;
  deliveries_count?: number;
}

export interface DeliveryStatusHistory {
  status_history_id?: number;
  old_status?: DeliveryStatus | null;
  new_status: DeliveryStatus;
  notes?: string | null;
  created_at?: string;
  creator?: {
    full_name?: string;
  };
}

export interface Delivery {
  delivery_id: number;
  order_id: number;
  address_id: number;
  delivery_person_id: number | null;
  status: DeliveryStatus;
  delivery_fee_tx?: number | string;
  assigned_at: string | null;
  delivered_at: string | null;
  notes: string | null;
  order?: DeliveryOrder;
  address?: DeliveryAddress;
  delivery_personnel?: DeliveryPersonnel | null;
  statusHistory?: DeliveryStatusHistory[];
}

export interface DeliveryStats {
  total: number;
  pending: number;
  assigned: number;
  picked_up: number;
  on_the_way: number;
  delivered: number;
  failed: number;
  cancelled: number;
}

export interface PersonnelStats {
  total: number;
  active: number;
  inactive: number;
  with_deliveries: number;
}

export interface DeliveryPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface DeliveriesData {
  items: Delivery[];
  pagination: DeliveryPagination;
  stats: DeliveryStats;
}

export interface PersonnelData {
  items: DeliveryPersonnel[];
  pagination: DeliveryPagination;
  stats: PersonnelStats;
}

export interface DeliveriesResponse {
  status: "success";
  message: string;
  data: DeliveriesData;
}

export interface DeliveryResponse {
  status: "success";
  message: string;
  data: Delivery;
}

export interface PersonnelResponse {
  status: "success";
  message: string;
  data: PersonnelData;
}

export interface PersonnelListResponse {
  status: "success";
  message: string;
  data: DeliveryPersonnel[];
}

export interface PersonnelSingleResponse {
  status: "success";
  message: string;
  data: DeliveryPersonnel;
}

export interface DeliveryDeleteResponse {
  status: "success";
  message: string;
}

export interface DeliveryPayload {
  order_id: number;
  address_id: number;
  delivery_person_id?: number | null;
  notes?: string | null;
}

export interface DeliveryUpdatePayload {
  address_id?: number;
  delivery_person_id?: number | null;
  status?: DeliveryStatus;
  notes?: string | null;
}

export interface PersonnelPayload {
  full_name: string;
  phone?: string | null;
  vehicle_type?: string | null;
  vehicle_plate?: string | null;
  is_active?: boolean;
}

export interface DeliveryFilters {
  search: string;
  branch_id: string;
  delivery_person_id: string;
  status: DeliveryStatus | "";
  date_from: string;
  date_to: string;
  page: number;
  per_page: number;
}

export interface PersonnelFilters {
  search: string;
  is_active: string;
  vehicle_type: string;
  page: number;
  per_page: number;
}

export interface AvailableDeliveryOrder {
  order_id: number;
  order_no: string;
  ordered_at?: string;
  total_amount?: number | string;
  customer?: DeliveryCustomer;
  branch?: DeliveryBranch;
}

export interface AvailableOrdersData {
  items: AvailableDeliveryOrder[];
  pagination: DeliveryPagination;
}

export interface AvailableOrdersResponse {
  status: "success";
  message: string;
  data: AvailableOrdersData;
}

export interface DeliveryAddressesResponse {
  status: "success";
  message: string;
  data: DeliveryAddress[];
}
