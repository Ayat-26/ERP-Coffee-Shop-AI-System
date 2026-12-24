"use client";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import LoadingState from "@/components/dashboard/shared/LoadingState";

import DashboardStats from "@/components/dashboard/home/DashboardStats";
import SalesChart from "@/components/dashboard/home/SalesChart";
import RecentOrders from "@/components/dashboard/home/RecentOrders";
import QuickLinks from "@/components/dashboard/home/QuickLinks";

import { useDashboard } from "@/hooks/useDashboard";

export default function DashboardPage() {
  const {
    statistics,
    salesChart,
    recentOrders,
    loading,
    error,
    refresh,
  } = useDashboard();

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="لوحة التحكم"
        description="نظرة شاملة على أداء نظام Coffee ERP"
      />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger-light px-4 py-3"
        >
          <p className="text-sm text-danger">{error}</p>

          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-md border border-danger/30 px-3 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger/10"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {loading && !statistics ? (
        <LoadingState
          message="جارٍ تحميل بيانات لوحة التحكم..."
          fullPage
        />
      ) : statistics ? (
        <>
          <DashboardStats stats={statistics} />

          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <SalesChart data={salesChart} />
            </div>

            <div className="min-w-0">
              <QuickLinks />
            </div>
          </div>

          <RecentOrders
            orders={recentOrders}
            loading={loading}
          />
        </>
      ) : null}
    </div>
  );
}