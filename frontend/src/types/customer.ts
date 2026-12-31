
export type CustomerType = "INDIVIDUAL" | "CORPORATE";

export type CustomerFeedbackSentiment =
  | "POSITIVE"
  | "NEGATIVE"
  | "NEUTRAL"
  | "MIXED";

export interface CustomerAddress {
  address_id: number;
  customer_id: number;
  label: string | null;
  address_text: string;
  city: string | null;
  landmark: string | null;
  is_default: boolean;
}

export interface Customer {
  customer_id: number;
  company_id: number;
  customer_no: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  customer_type: CustomerType;
  tax_no: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  addresses?: CustomerAddress[];
}

export interface CustomerFeedbackCustomer {
  customer_id: number;
  customer_no: string;
  full_name: string;
  phone: string | null;
}

export interface CustomerFeedbackBranch {
  branch_id: number;
  branch_name: string;
}

export interface CustomerFeedback {
  feedback_id: number;
  customer_id: number | null;
  branch_id: number | null;
  rating: number | null;
  comment: string | null;
  sentiment: CustomerFeedbackSentiment | null;
  sentiment_score: number | string | null;
  analyzed_at: string | null;
  created_at: string;
  customer?: CustomerFeedbackCustomer | null;
  branch?: CustomerFeedbackBranch | null;
}

export interface CustomerStats {
  total: number;
  active: number;
  inactive: number;
  individual: number;
  corporate: number;
}

export interface CustomerFeedbackStats {
  total: number;
  average_rating: number;
  positive: number;
  negative: number;
  neutral: number;
  mixed: number;
}

export interface CustomerPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface CustomersData {
  items: Customer[];
  pagination: CustomerPagination;
  stats: CustomerStats;
}

export interface CustomerFeedbackData {
  items: CustomerFeedback[];
  pagination: CustomerPagination;
  stats: CustomerFeedbackStats;
}

export interface CustomerListResponse {
  status: "success";
  message: string;
  data: CustomersData;
}

export interface CustomerFeedbackListResponse {
  status: boolean;
  message: string;
  data: CustomerFeedbackData;
}

export interface CustomerResponse {
  status: "success";
  message: string;
  data: Customer;
}

export interface CustomerAddressResponse {
  status: boolean;
  message: string;
  data: CustomerAddress;
}

export interface CustomerFeedbackResponse {
  status: boolean;
  message: string;
  data: CustomerFeedback;
}

export interface CustomerDeleteResponse {
  status: "success";
  message: string;
}

export interface CustomerAddressListResponse {
  status: boolean;
  message: string;
  data: CustomerAddress[];
}

export interface CustomerPayload {
  full_name: string;
  phone?: string | null;
  email?: string | null;
  customer_type: CustomerType;
  tax_no?: string | null;
  notes?: string | null;
  is_active?: boolean;
}

export interface CustomerAddressPayload {
  label?: string | null;
  address_text: string;
  city?: string | null;
  landmark?: string | null;
  is_default?: boolean;
}

export interface CustomerFeedbackPayload {
  customer_id?: number | null;
  branch_id?: number | null;
  rating?: number | null;
  comment?: string | null;
  sentiment?: CustomerFeedbackSentiment | null;
  sentiment_score?: number | null;
  analyzed_at?: string | null;
}

export interface CustomerFilters {
  search: string;
  customer_type: CustomerType | "";
  is_active: string;
  page: number;
  per_page: number;
}

export interface CustomerFeedbackFilters {
  search: string;
  rating: number | "";
  sentiment: CustomerFeedbackSentiment | "";
  branch_id: string;
  page: number;
  per_page: number;
}
