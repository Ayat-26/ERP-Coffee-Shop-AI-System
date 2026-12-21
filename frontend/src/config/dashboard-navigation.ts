// frontend/src/config/dashboard-navigation.ts
import {
  LayoutDashboard, ShoppingCart, Users, Package, Coffee,
  BookOpen, UserCog, BarChart3, Brain, Settings, Bell,
  Warehouse, Truck, CreditCard, Receipt, Building2,
  CalendarCheck, Wallet, FileText, Boxes, Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon?: LucideIcon;
}

export interface NavSection {
  title: string;
  icon: LucideIcon;
  items: NavItem[];
}

export const dashboardNavigation: NavItem[] = [
  { title: "لوحة التحكم", href: "/dashboard", icon: LayoutDashboard },
];

export const dashboardSections: NavSection[] = [
  {
    title: "العمليات (نقاط البيع)",
    icon: ShoppingCart,
    items: [
      { title: "الطلبات", href: "/dashboard/orders", icon: Receipt },
      { title: "المدفوعات", href: "/dashboard/payments", icon: CreditCard },
      { title: "جلسات نقاط البيع", href: "/dashboard/pos-sessions", icon: ShoppingCart },
      { title: "أجهزة نقاط البيع", href: "/dashboard/pos-terminals", icon: CreditCard },
      { title: "الورديات", href: "/dashboard/shifts", icon: Wallet },
      { title: "طاولات المقهى", href: "/dashboard/cafe-tables", icon: Coffee },
      { title: "الحجوزات", href: "/dashboard/reservations", icon: CalendarCheck },
      { title: "التوصيل", href: "/dashboard/deliveries", icon: Truck },
    ],
  },
  {
    title: "العملاء والمبيعات",
    icon: Users,
    items: [
      { title: "العملاء", href: "/dashboard/customers", icon: Users },
      { title: "عناوين العملاء", href: "/dashboard/customer-addresses", icon: Users },
      { title: "إيصالات العملاء", href: "/dashboard/customer-receipts", icon: Receipt },
      { title: "الفواتير", href: "/dashboard/invoices", icon: FileText },
      { title: "مرتجعات المبيعات", href: "/dashboard/sales-returns", icon: Receipt },
      { title: "برامج الولاء", href: "/dashboard/loyalty-programs", icon: Sparkles },
      { title: "الكوبونات", href: "/dashboard/coupons", icon: Sparkles },
      { title: "الخصومات", href: "/dashboard/discounts", icon: Sparkles },
    ],
  },
  {
    title: "المخزون والمشتريات",
    icon: Warehouse,
    items: [
      { title: "المكونات", href: "/dashboard/ingredients", icon: Package },
      { title: "المستودعات", href: "/dashboard/warehouses", icon: Warehouse },
      { title: "أرصدة المخزون", href: "/dashboard/inventory-balances", icon: Boxes },
      { title: "دفعات المخزون", href: "/dashboard/inventory-lots", icon: Boxes },
      { title: "حركات المخزون", href: "/dashboard/inventory-transactions", icon: Boxes },
      { title: "الموردون", href: "/dashboard/suppliers", icon: Truck },
      { title: "أوامر الشراء", href: "/dashboard/purchase-orders", icon: FileText },
      { title: "طلبات الشراء", href: "/dashboard/purchase-requests", icon: FileText },
      { title: "إيصالات الاستلام", href: "/dashboard/goods-receipts", icon: Receipt },
      { title: "مرتجعات الشراء", href: "/dashboard/purchase-returns", icon: Receipt },
      { title: "تحويلات المخزون", href: "/dashboard/stock-transfers", icon: Boxes },
      { title: "تسويات المخزون", href: "/dashboard/stock-adjustments", icon: Boxes },
      { title: "الجرد", href: "/dashboard/stocktakes", icon: Boxes },
      { title: "سجلات الهدر", href: "/dashboard/wastage-records", icon: Boxes },
    ],
  },
  {
    title: "المنتجات والإنتاج",
    icon: Coffee,
    items: [
      { title: "المنتجات", href: "/dashboard/products", icon: Coffee },
      { title: "أنواع المنتجات", href: "/dashboard/product-variants", icon: Coffee },
      { title: "تصنيفات المنتجات", href: "/dashboard/product-categories", icon: Coffee },
      { title: "قوائم الأسعار", href: "/dashboard/price-lists", icon: FileText },
      { title: "الإضافات", href: "/dashboard/addons", icon: Sparkles },
      { title: "الوصفات", href: "/dashboard/recipes", icon: FileText },
      { title: "أوامر الإنتاج", href: "/dashboard/production-work-orders", icon: FileText },
    ],
  },
  {
    title: "المحاسبة",
    icon: BookOpen,
    items: [
      { title: "دليل الحسابات", href: "/dashboard/chart-of-accounts", icon: BookOpen },
      { title: "القيود اليومية", href: "/dashboard/journal-entries", icon: FileText },
      { title: "الفترات المحاسبية", href: "/dashboard/accounting-periods", icon: CalendarCheck },
      { title: "السنوات المالية", href: "/dashboard/fiscal-years", icon: CalendarCheck },
      { title: "الميزانيات", href: "/dashboard/budgets", icon: FileText },
      { title: "المصروفات", href: "/dashboard/expenses", icon: Receipt },
      { title: "الأصول الثابتة", href: "/dashboard/fixed-assets", icon: Building2 },
      { title: "الحسابات البنكية", href: "/dashboard/bank-accounts", icon: CreditCard },
      { title: "الحسابات النقدية", href: "/dashboard/cash-accounts", icon: Wallet },
      { title: "المطالبات النقدية", href: "/dashboard/expense-claims", icon: Receipt },
    ],
  },
  {
    title: "الموارد البشرية",
    icon: UserCog,
    items: [
      { title: "الموظفون", href: "/dashboard/employees", icon: UserCog },
      { title: "الأقسام", href: "/dashboard/departments", icon: Building2 },
      { title: "الحضور", href: "/dashboard/attendance-records", icon: CalendarCheck },
      { title: "الإجازات", href: "/dashboard/leave-requests", icon: CalendarCheck },
      { title: "الرواتب", href: "/dashboard/payroll-runs", icon: Wallet },
      { title: "قروض الموظفين", href: "/dashboard/employee-loans", icon: Wallet },
      { title: "تقييم الأداء", href: "/dashboard/performance-reviews", icon: BarChart3 },
      { title: "التوظيف", href: "/dashboard/recruitment-vacancies", icon: Users },
    ],
  },
  {
    title: "التقارير والتحليلات",
    icon: BarChart3,
    items: [
      { title: "سجل التقارير", href: "/dashboard/report-logs", icon: BarChart3 },
      { title: "التقارير المجدولة", href: "/dashboard/scheduled-reports", icon: BarChart3 },
    ],
  },
  {
    title: "الذكاء الاصطناعي",
    icon: Brain,
    items: [
      { title: "نماذج AI", href: "/dashboard/ai-model-registry", icon: Brain },
      { title: "مزودو AI", href: "/dashboard/ai-providers", icon: Brain },
      { title: "التنبؤات", href: "/dashboard/ai-forecasts", icon: BarChart3 },
      { title: "التوصيات", href: "/dashboard/ai-recommendations", icon: Sparkles },
      { title: "الشذوذ", href: "/dashboard/ai-anomalies", icon: Sparkles },
      { title: "المحادثات", href: "/dashboard/ai-conversations", icon: Brain },
    ],
  },
  {
    title: "الإشعارات",
    icon: Bell,
    items: [
      { title: "الإشعارات", href: "/dashboard/notifications", icon: Bell },
      { title: "قوالب الإشعارات", href: "/dashboard/notification-templates", icon: Bell },
    ],
  },
  {
    title: "الإعدادات",
    icon: Settings,
    items: [
      { title: "الشركات", href: "/dashboard/companies", icon: Building2 },
      { title: "الفروع", href: "/dashboard/branches", icon: Building2 },
      { title: "المستخدمون", href: "/dashboard/users", icon: Users },
      { title: "الأدوار", href: "/dashboard/roles", icon: UserCog },
      { title: "الصلاحيات", href: "/dashboard/permissions", icon: UserCog },
      { title: "العملات", href: "/dashboard/currencies", icon: Wallet },
      { title: "أسعار الصرف", href: "/dashboard/exchange-rates", icon: Wallet },
      { title: "معدلات الضريبة", href: "/dashboard/tax-rates", icon: Receipt },
      { title: "إعدادات النظام", href: "/dashboard/system-settings", icon: Settings },
    ],
  },
];