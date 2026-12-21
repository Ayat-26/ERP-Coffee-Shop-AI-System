<?php

namespace App\Http\Controllers\Api\V1\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Ingredient;
use App\Models\Delivery;
use App\Models\Invoice;
use App\Models\Employee;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardStatisticsController extends Controller
{
    /**
     * إحصائيات لوحة التحكم الرئيسية
     * GET /api/v1/dashboard/statistics
     */
    public function index(): JsonResponse
    {
        $companyId = auth()->user()->company_id;
        $today     = now()->startOfDay();

        $totalSales = (float) Order::where('company_id', $companyId)
            ->where('payment_status', 'paid')
            ->sum('total_amount');

        $totalOrders = Order::where('company_id', $companyId)->count();

        $totalCustomers = Customer::where('company_id', $companyId)->count();

        $totalProducts = Product::where('company_id', $companyId)->count();

        $todaySales = (float) Order::where('company_id', $companyId)
            ->where('created_at', '>=', $today)
            ->sum('total_amount');

        $todayOrders = Order::where('company_id', $companyId)
            ->where('created_at', '>=', $today)
            ->count();

        $pendingDeliveries = Delivery::whereHas('order', function ($q) use ($companyId) {
                $q->where('company_id', $companyId);
            })
            ->whereIn('status', ['pending', 'assigned', 'in_transit'])
            ->count();

        $lowStockItems = Ingredient::where('company_id', $companyId)
            ->whereColumn('current_stock', '<=', 'reorder_level')
            ->count();

        $unpaidInvoices = Invoice::where('company_id', $companyId)
            ->whereIn('status', ['unpaid', 'partial'])
            ->count();

        $activeEmployees = Employee::where('company_id', $companyId)
            ->where('is_active', true)
            ->count();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'total_sales'        => $totalSales,
                'total_orders'       => $totalOrders,
                'total_customers'    => $totalCustomers,
                'total_products'     => $totalProducts,
                'today_sales'        => $todaySales,
                'today_orders'       => $todayOrders,
                'pending_deliveries' => $pendingDeliveries,
                'low_stock_items'    => $lowStockItems,
                'unpaid_invoices'    => $unpaidInvoices,
                'active_employees'   => $activeEmployees,
            ],
        ]);
    }

    /**
     * مبيعات آخر 7 أيام (للرسم البياني)
     * GET /api/v1/dashboard/sales-chart
     */
    public function salesChart(): JsonResponse
    {
        $companyId = auth()->user()->company_id;

        $from = now()->subDays(6)->startOfDay();

        $rows = Order::where('company_id', $companyId)
            ->where('created_at', '>=', $from)
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as orders_count'),
                DB::raw('SUM(total_amount) as total_sales')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        // نبني مصفوفة كاملة لآخر 7 أيام حتى تظهر الأيام الفارغة
        $days = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->toDateString();
            $days[] = [
                'date'         => $date,
                'label'        => now()->subDays($i)->locale('ar')->dayName,
                'orders_count' => (int) ($rows[$date]->orders_count ?? 0),
                'total_sales'  => (float) ($rows[$date]->total_sales ?? 0),
            ];
        }

        return response()->json([
            'status' => 'success',
            'data'   => $days,
        ]);
    }

    /**
     * أفضل 5 منتجات مبيعاً
     * GET /api/v1/dashboard/top-products
     */
    public function topProducts(): JsonResponse
    {
        $companyId = auth()->user()->company_id;

        $products = DB::table('order_items')
            ->join('orders', 'orders.order_id', '=', 'order_items.order_id')
            ->join('product_variants', 'product_variants.variant_id', '=', 'order_items.variant_id')
            ->join('products', 'products.product_id', '=', 'product_variants.product_id')
            ->where('orders.company_id', $companyId)
            ->where('orders.payment_status', 'paid')
            ->select(
                'products.product_id',
                'products.product_name',
                DB::raw('SUM(order_items.quantity) as total_quantity'),
                DB::raw('SUM(order_items.line_total) as total_revenue')
            )
            ->groupBy('products.product_id', 'products.product_name')
            ->orderByDesc('total_quantity')
            ->limit(5)
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $products,
        ]);
    }
}