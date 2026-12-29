export type OrderStatus =
  | "DRAFT"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export type OrderType =
  | "DINE_IN"
  | "TAKEAWAY"
  | "DELIVERY";

export interface OrderBranch {
  branch_id: number;
  branch_code: string;
  branch_name: string;
}

export interface OrderCustomer {
  customer_id: number;
  customer_no: string;
  full_name: string;
  phone: string | null;
}

export interface OrderCashier {
  employee_id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
}

export interface OrderTerminal {
  terminal_id: number;
  terminal_code: string;
  terminal_name: string;
}

export interface OrderPosSession {
  session_id: number;
  terminal_id: number;
  status: string;
  terminal?: OrderTerminal | null;
}

export interface OrderProduct {
  product_id: number;
  product_code: string;
  product_name: string;
  image_url?: string | null;
}

export interface OrderVariant {
  variant_id: number;
  variant_name: string;
  sku: string | null;
  product?: OrderProduct | null;
}

export interface OrderItem {
  order_item_id: number;
  order_id: number;
  variant_id: number;
  product_name_snapshot: string;
  variant_name_snapshot: string | null;
  quantity: number | string;
  unit_price_tx: number | string;
  discount_tx: number | string;
  tax_tx: number | string;
  line_total_tx: number | string;
  notes: string | null;
  variant?: OrderVariant | null;
}

export interface OrderPayment {
  payment_id: number;
  order_id: number;
  payment_method: string;
  currency_code: string;
  exchange_rate_to_base: number | string;
  amount_tx: number | string;
  amount_base: number | string;
  transaction_reference: string | null;
  status: string;
  paid_at: string | null;
}

export interface OrderDiscount {
  order_discount_id: number;
  order_id: number;
  discount_id: number | null;
  coupon_id: number | null;
  amount_tx: number | string;
}

export interface OrderTax {
  order_tax_id: number;
  order_id: number;
  tax_rate_id: number;
  taxable_amount_tx: number | string;
  tax_amount_tx: number | string;
}

export interface Order {
  order_id: number;
  company_id: number;
  branch_id: number;
  order_no: string;

  customer_id: number | null;
  cashier_employee_id: number;
  shift_id: number | null;
  table_id: number | null;
  pos_session_id: number | null;

  order_type: OrderType;
  status: OrderStatus;

  currency_code: string;
  exchange_rate_to_base: number | string;

  subtotal_tx: number | string;
  discount_tx: number | string;
  tax_tx: number | string;
  delivery_fee_tx: number | string;
  total_tx: number | string;
  total_base: number | string;

  notes: string | null;

  ordered_at: string;
  completed_at: string | null;
  cancelled_at: string | null;

  branch?: OrderBranch | null;
  customer?: OrderCustomer | null;
  cashier?: OrderCashier | null;
  posSession?: OrderPosSession | null;

  items?: OrderItem[];
  payments?: OrderPayment[];
  discounts?: OrderDiscount[];
  taxes?: OrderTax[];
}

export interface OrderPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface OrderListData extends OrderPagination {
  data: Order[];
}

export interface OrdersResponse {
  success: boolean;
  data: OrderListData;
}

export interface OrderResponse {
  success: boolean;
  data: Order;
}

export interface OrderFilters {
  search?: string;
  branch_id?: number | "all";
  status?: OrderStatus | "all";
  page?: number;
  per_page?: number;
}
