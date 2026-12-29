export type PosOrderStatus =
  | "DRAFT"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface PosCategory {
  category_id: number;
  category_name: string;
  is_active?: boolean;
}

export interface PosVariant {
  variant_id: number;
  product_id: number;
  variant_name: string;
  sku: string | null;
  barcode: string | null;
  is_active: boolean;
  unit_price: number | string | null;
}

export interface PosProduct {
  product_id: number;
  company_id: number;
  category_id: number | null;
  product_code: string;
  product_name: string;
  description: string | null;
  image_url: string | null;
  product_kind: string;
  is_active: boolean;
  category?: PosCategory | null;
  variants: PosVariant[];
}

export interface PosPriceList {
  price_list_id: number;
  price_list_name: string;
  currency_code: string;
}

export interface LaravelPagination<T> {
  current_page: number;
  data: T[];
  first_page_url?: string | null;
  from?: number | null;
  last_page: number;
  last_page_url?: string | null;
  links?: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
  next_page_url?: string | null;
  path?: string;
  per_page: number;
  prev_page_url?: string | null;
  to?: number | null;
  total: number;
}

export interface PosProductsResponse {
  status: string;
  message: string;
  data: {
    price_list: PosPriceList | null;
    products: LaravelPagination<PosProduct>;
  };
}

export interface PosTerminal {
  terminal_id: number;
  company_id: number;
  branch_id: number;
  terminal_code: string;
  terminal_name: string;
  device_serial: string | null;
  is_active: boolean;
  cash_register_id: number | null;
  branch?: {
    branch_id: number;
    branch_name: string;
  };
}

export interface PosSession {
  session_id: number;
  terminal_id: number;
  shift_id: number | null;
  opened_by: number;
  closed_by: number | null;
  opened_at: string;
  closed_at: string | null;
  opening_cash: string | number;
  closing_cash: string | number | null;
  status: "OPEN" | "CLOSED";
  terminal?: PosTerminal;
}

export interface PosTerminalListResponse {
  message: string;
  data: LaravelPagination<PosTerminal>;
}

export interface PosSessionListResponse {
  status: string;
  message: string;
  data: LaravelPagination<PosSession>;
}

export interface PosSessionResponse {
  status: string;
  message: string;
  data: PosSession;
}


export type PosOrderType = "DINE_IN" | "TAKEAWAY" | "DELIVERY";

export interface PosOrderItemInput {
  variant_id: number;
  quantity: number;
  unit_price_tx: number;
  discount_tx?: number;
  notes?: string | null;
}

export interface PosCreateOrderPayload {
  branch_id: number;
  session_id: number;
  customer_id?: number | null;
  order_type: PosOrderType;
  currency_code: string;
  exchange_rate_to_base: number;
  discount_tx: number;
  delivery_fee_tx: number;
  notes?: string | null;
  table_id?: number | null;
  items: PosOrderItemInput[];
}


export interface PosOrderItem {
  order_item_id: number;
  order_id: number;
  variant_id: number;
  product_name_snapshot: string;
  variant_name_snapshot: string;
  quantity: string | number;
  unit_price_tx: string | number;
  discount_tx: string | number;
  tax_tx: string | number;
  line_total_tx: string | number;
  notes?: string | null;
}

export interface PosPayment {
  payment_id: number;
  order_id: number;
  payment_method: string;
  currency_code: string;
  amount_tx: string | number;
  status: string;
  paid_at: string;
}

export interface PosOrder {
  order_id: number;
  order_no: string;
  company_id: number;
  branch_id: number;
  customer_id: number | null;
  cashier_employee_id: number;
  pos_session_id: number;
  order_type: string;
  status: PosOrderStatus;
  table_id: number | null;
  currency_code: string;
  exchange_rate_to_base: string | number;
  subtotal_tx: string | number;
  discount_tx: string | number;
  tax_tx: string | number;
  delivery_fee_tx: string | number;
  total_tx: string | number;
  total_base: string | number;
  notes: string | null;
  ordered_at: string;
  items: PosOrderItem[];
  payments?: PosPayment[];
}

export interface PosOrderResponse {
  success: boolean;
  message?: string;
  data: PosOrder;
}

export interface PosPaymentPayload {
  amount_received: string;
  idempotency_key: string;
}

export interface PosPaymentResult {
  duplicate: boolean;
  payment: PosPayment;
  cash_movement?: {
    cash_movement_id: number;
    amount: string | number;
    movement_type: string;
  };
  received_amount: string;
  payment_amount?: string;
  change_amount: string;
  paid_amount: string;
  remaining_amount: string;
}

export interface PosPaymentResponse {
  success: boolean;
  message: string;
  data: PosPaymentResult;
}

export interface PosStatusPayload {
  status: Exclude<PosOrderStatus, "DRAFT">;
}

export interface PosStatusResponse {
  success: boolean;
  message: string;
  data: PosOrder;
}

export interface PosApiError {
  message?: string;
  errors?: Record<string, string[]>;
}


export interface PosCartItem {
  variant_id: number;
  product_id: number;
  product_name: string;
  variant_name: string;
  product_code: string;
  unit_price: number;
  quantity: number;
  notes: string;
}