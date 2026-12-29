export type PaymentMethod = "CASH";

export type PaymentStatus = "COMPLETED";

export interface PaymentBranch {
  branch_id: number;
  branch_code: string;
  branch_name: string;
}

export interface PaymentCustomer {
  customer_id: number;
  customer_no?: string;
  full_name: string;
  phone: string | null;
}

export interface PaymentCashier {
  employee_id: number;
  employee_no?: string;
  first_name: string;
  last_name: string;
}

export interface PaymentOrder {
  order_id: number;
  order_no: string;
  branch_id: number;
  customer_id: number | null;
  cashier_employee_id: number;
  currency_code: string;
  total_tx?: number | string;
  status: string;
  branch?: PaymentBranch | null;
  customer?: PaymentCustomer | null;
  cashier?: PaymentCashier | null;
}

export interface PaymentEmployee {
  employee_id: number;
  employee_no: string;
  first_name: string;
  last_name: string;
}

export interface PaymentCashAccount {
  cash_account_id: number;
  cash_name: string;
  currency_code: string;
}

export interface PaymentBankAccount {
  bank_account_id: number;
  bank_name: string;
  currency_code?: string;
}

export interface PaymentShift {
  shift_id: number;
}

export interface PaymentRefund {
  refund_id: number;
  payment_id: number;
  amount_tx: number | string;
  status: string;
}

export interface Payment {
  payment_id: number;
  order_id: number;
  shift_id: number | null;
  cash_account_id: number | null;
  bank_account_id: number | null;
  payment_method: PaymentMethod;
  currency_code: string;
  exchange_rate_to_base: number | string;
  amount_tx: number | string;
  amount_base: number | string;
  transaction_reference: string | null;
  status: PaymentStatus;
  received_by: number | null;
  paid_at: string | null;

  order?: PaymentOrder | null;
  receiver?: PaymentEmployee | null;
  cashAccount?: PaymentCashAccount | null;
  bankAccount?: PaymentBankAccount | null;
  shift?: PaymentShift | null;
  refunds?: PaymentRefund[];
}

export interface PaymentPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface PaymentListData extends PaymentPagination {
  data: Payment[];
}

export interface PaymentsResponse {
  success: boolean;
  data: PaymentListData;
}

export interface PaymentResponse {
  success: boolean;
  data: Payment;
}

export interface PaymentFilters {
  search?: string;
  branch_id?: number | "all";
  payment_method?: PaymentMethod | "all";
  status?: PaymentStatus | "all";
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}