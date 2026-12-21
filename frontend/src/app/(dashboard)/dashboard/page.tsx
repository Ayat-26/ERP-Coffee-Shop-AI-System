// frontend/src/app/(dashboard)/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import {
  ShoppingCart, Users, Coffee, DollarSign, Truck,
  AlertTriangle, TrendingUp, Clock,
} from "lucide-react";

import PageHeader from "@/components/dashboard/shared/PageHeader";
import SectionTitle from "@/components/dashboard/shared/SectionTitle";
import StatCard from "@/components/dashboard/widgets/StatCard";
import ChartCard from "@/components/dashboard/widgets/ChartCard";
import ReportCard from "@/components/dashboard/widgets/ReportCard";
import { dashboardService, type DashboardStats, type RecentOrder } from "@/services/dashboard.service";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [s, orders] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRecentOrders(),
        ]);
        if (active) {
          setStats(s);
          setRecentOrders(orders);
        }
      } catch {
        // fallback لقيم افتراضية
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const s = stats ?? {
    total_sales: 0, total_orders: 0, total_customers: 0, total_products: 0,
    today_sales: 0, today_orders: 0, pending_deliveries: 0, low_stock_items: 0,
  };

  return (
    // الخلفية الرمادية الفاتحة هنا
    <div className="min-h-[calc(100vh-72px)] bg-gray-50 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="لوحة التحكم"
        description="نظرة شاملة على أداء نظام Coffee ERP"
      />

      {/* بطاقات الإحصائيات - بيضاء افتراضياً من StatCard */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="إجمالي المبيعات"
          value={s.total_sales.toLocaleString("ar")}
          unit="ر.ي"
          icon={DollarSign}
          color="success"
        />
        <StatCard
          title="إجمالي الطلبات"
          value={s.total_orders}
          unit="طلب"
          icon={ShoppingCart}
          color="primary"
        />
        <StatCard
          title="العملاء"
          value={s.total_customers}
          unit="عميل"
          icon={Users}
          color="info"
        />
        <StatCard
          title="المنتجات"
          value={s.total_products}
          unit="منتج"
          icon={Coffee}
          color="warning"
        />
      </section>

      {/* إحصائيات اليوم */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="مبيعات اليوم"
          value={s.today_sales.toLocaleString("ar")}
          unit="ر.ي"
          icon={TrendingUp}
          color="success"
        />
        <StatCard
          title="طلبات اليوم"
          value={s.today_orders}
          unit="طلب"
          icon={Clock}
          color="primary"
        />
        <StatCard
          title="توصيلات معلقة"
          value={s.pending_deliveries}
          unit="طلب"
          icon={Truck}
          color="warning"
        />
        <StatCard
          title="مخزون منخفض"
          value={s.low_stock_items}
          unit="عنصر"
          icon={AlertTriangle}
          color="danger"
        />
      </section>

      {/* الرسم البياني + الطلبات الأخيرة */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="مبيعات آخر 7 أيام"
            subtitle="حركة المبيعات اليومية"
          >
            <div className="flex h-64 items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-500">
              (سيتم هنا عرض رسم بياني للمبيعات — اربط بمكتبة charts)
            </div>
          </ChartCard>
        </div>

        <ChartCard title="الطلبات الأخيرة" subtitle="آخر 5 طلبات">
          {loading ? (
            <p className="text-sm text-gray-500">جارٍ التحميل...</p>
          ) : recentOrders.length === 0 ? (
            <p className="text-sm text-gray-500">لا توجد طلبات حديثة</p>
          ) : (
            <ul className="space-y-3">
              {recentOrders.slice(0, 5).map((o) => (
                <li
                  key={o.order_id}
                  className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-gray-900">
                      #{o.order_number}
                    </p>
                    <p className="truncate text-[11px] text-gray-500">
                      {o.customer_name || "عميل نقدي"}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-primary">
                    {o.total_amount.toLocaleString("ar")} ر.ي
                  </span>
                </li>
              ))}
            </ul>
          )}
        </ChartCard>
      </section>

      {/* روابط سريعة للتقارير */}
      <section className="mt-8">
        <SectionTitle title="روابط سريعة" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ReportCard title="تقرير المبيعات" description="ملخص المبيعات حسب الفترة" href="/dashboard/invoices" />
          <ReportCard title="تقرير المخزون" description="أرصدة وحركات المخزون" href="/dashboard/inventory-balances" />
          <ReportCard title="تقرير الرواتب" description="ملخص الرواتب الشهرية" href="/dashboard/payroll-runs" />
          <ReportCard title="تقرير الذكاء الاصطناعي" description="التنبؤات والتوصيات" href="/dashboard/ai-forecasts" />
        </div>
      </section>
    </div>
  );
}