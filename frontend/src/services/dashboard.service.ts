import { apiRequest } from "@/lib/api";

import type {
  ApiResponse,
  DashboardStatistics,
  SalesChartItem,
  RecentOrder,
  TopProduct,
  RecentActivity,
} from "@/types/dashboard";

export const dashboardService = {
  async getStatistics(): Promise<ApiResponse<DashboardStatistics>> {
    return apiRequest<ApiResponse<DashboardStatistics>>(
      "/api/v1/dashboard/statistics"
    );
  },

  async getSalesChart(): Promise<ApiResponse<SalesChartItem[]>> {
    return apiRequest<ApiResponse<SalesChartItem[]>>(
      "/api/v1/dashboard/sales-chart"
    );
  },

  async getRecentOrders(): Promise<ApiResponse<RecentOrder[]>> {
    return apiRequest<ApiResponse<RecentOrder[]>>(
      "/api/v1/dashboard/recent-orders"
    );
  },

  async getTopProducts(): Promise<ApiResponse<TopProduct[]>> {
    return apiRequest<ApiResponse<TopProduct[]>>(
      "/api/v1/dashboard/top-products"
    );
  },

  async getRecentActivity(): Promise<ApiResponse<RecentActivity[]>> {
    return apiRequest<ApiResponse<RecentActivity[]>>(
      "/api/v1/dashboard/recent-activity"
    );
  },
};