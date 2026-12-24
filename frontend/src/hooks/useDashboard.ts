"use client";

import { useCallback, useEffect, useState } from "react";

import { dashboardService } from "@/services/dashboard.service";

import type {
  DashboardStatistics,
  SalesChartItem,
  RecentOrder,
} from "@/types/dashboard";

interface DashboardData {
  statistics: DashboardStatistics | null;
  salesChart: SalesChartItem[];
  recentOrders: RecentOrder[];
}

const initialData: DashboardData = {
  statistics: null,
  salesChart: [],
  recentOrders: [],
};

export function useDashboard() {
  const [data, setData] = useState<DashboardData>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [statisticsResponse, chartResponse, ordersResponse] =
        await Promise.all([
          dashboardService.getStatistics(),
          dashboardService.getSalesChart(),
          dashboardService.getRecentOrders(),
        ]);

      setData({
        statistics: statisticsResponse.data,
        salesChart: chartResponse.data,
        recentOrders: ordersResponse.data,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تعذر تحميل بيانات لوحة التحكم."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  return {
    ...data,
    loading,
    error,
    refresh: fetchDashboard,
  };
}