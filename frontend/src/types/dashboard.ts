export interface DashboardStatistics {
  total_sales: number;
  total_orders: number;
  total_customers: number;
  total_products: number;
  today_sales: number;
  today_orders: number;
  pending_deliveries: number;
  low_stock_items: number;
  unpaid_invoices: number;
  active_employees: number;
}

export interface SalesChartItem {
  date: string;
  label: string;
  orders_count: number;
  total_sales: number;
}

export interface RecentOrder {
  order_id: number;
  order_number: string;
  customer_name: string | null;
  branch_name: string | null;
  total_amount: number;
  status: string;
  payment_status: string;
  created_at: string | null;
}

export interface TopProduct {
  product_id: number;
  product_name: string;
  total_quantity: number;
  total_revenue: number;
}

export interface RecentActivity {
  log_id: number;
  action: string;
  description: string;
  user_name: string | null;
  created_at: string | null;
}

export interface ApiResponse<T> {
  status: string;
  data: T;
}