
export type InvoiceStatus =
  | "DRAFT"
  | "ISSUED"
  | "PAID"
  | "PART_PAID"
  | "VOID"
  | "REFUNDED";

export interface InvoiceCurrency {
  currency_code: string;
  currency_name: string;
  symbol: string;
  decimal_places: number;
  is_active: boolean;
}

export interface InvoiceBranch {
  branch_id: number;
  branch_code: string;
  branch_name: string;
  phone: string | null;
  email: string | null;
  country_code: string | null;
  city: string | null;
  address: string | null;
  timezone_name: string;
}

export interface InvoiceCustomer {
  customer_id: number;
  customer_no: string | null;
  full_name: string;
  phone: string | null;
  email?: string | null;
  tax_no?: string | null;
}

export interface InvoiceCashier {
  employee_id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
}

export interface InvoicePayment {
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

export interface InvoiceOrder {
  order_id: number;
  company_id: number;
  branch_id: number;
  order_no: string;
  customer_id: number | null;
  cashier_employee_id: number;
  order_type: "DINE_IN" | "TAKEAWAY" | "DELIVERY";
  status: string;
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
  branch?: InvoiceBranch | null;
  customer?: InvoiceCustomer | null;
  cashier?: InvoiceCashier | null;
  payments?: InvoicePayment[];
  items?: import("@/types/order").OrderItem[];
}
export interface InvoiceItem {
  invoice_item_id: number;
  invoice_id: number;
  order_item_id: number | null;
  product_name_snapshot: string;
  variant_name_snapshot: string | null;
  quantity: number | string;
  unit_price_tx: number | string;
  discount_tx: number | string;
  tax_tx: number | string;
  line_total_tx: number | string;
  unit_price_base: number | string;
  notes: string | null;
}

export interface Invoice {
  invoice_id: number;
  order_id: number;
  invoice_no: string | null;
  issued_at: string | null;
  created_at?: string;
  updated_at?: string;
  currency_code: string;
  exchange_rate_to_base: number | string;
  subtotal_tx: number | string;
  tax_tx: number | string;
  discount_tx: number | string;
  total_tx: number | string;
  total_base: number | string;
  status: InvoiceStatus;
  currency?: InvoiceCurrency;
  items?: InvoiceItem[];
  order?: InvoiceOrder;
}

export interface InvoiceStats {
  total: number;
  draft: number;
  issued: number;
  paid: number;
  part_paid: number;
  void: number;
  total_amount: number | string;
}

export interface InvoicePagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface InvoiceListData {
  items: Invoice[];
  pagination: InvoicePagination;
  stats: InvoiceStats;
}

export interface InvoicesResponse {
  status: "success";
  message: string;
  data: InvoiceListData;
}

export interface InvoiceResponse {
  status: "success";
  message: string;
  data: Invoice;
}

export interface InvoiceFilters {
  search?: string;
  status?: InvoiceStatus | "all";
  branch_id?: number | "all";
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

export interface CreateInvoicePayload {
  order_id: number;
}

export interface UpdateInvoicePayload {
  notes?: string | null;
}

export interface CancelInvoicePayload {
  reason: string;
}

export interface AvailableOrdersData {
  items: InvoiceOrder[];
  pagination: InvoicePagination;
}

export interface AvailableOrdersResponse {
  status: "success";
  message: string;
  data: AvailableOrdersData;
}
