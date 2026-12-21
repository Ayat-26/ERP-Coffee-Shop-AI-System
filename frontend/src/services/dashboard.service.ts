// frontend/src/services/dashboard.service.ts
import { apiRequest } from "@/lib/api";

export interface DashboardStats {
  total_sales: number;
  total_orders: number;
  total_customers: number;
  total_products: number;
  today_sales: number;
  today_orders: number;
  pending_deliveries: number;
  low_stock_items: number;
}

export interface RecentOrder {
  order_id: number;
  order_number: string;
  customer_name: string | null;
  total_amount: number;
  status: string;
  created_at: string;
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    return apiRequest<DashboardStats>("/dashboard/stats");
  },

  async getRecentOrders(): Promise<RecentOrder[]> {
    return apiRequest<RecentOrder[]>("/dashboard/recent-orders");
  },
};