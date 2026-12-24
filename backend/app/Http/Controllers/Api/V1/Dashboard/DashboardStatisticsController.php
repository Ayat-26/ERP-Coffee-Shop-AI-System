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
        $today = now()->startOfDay();

        // إجمالي المبيعات من الدفعات المكتملة بالعملة الأساسية
        $totalSales = (float) DB::table('erp.payments')
            ->join('erp.orders', 'orders.order_id', '=', 'payments.order_id')
            ->where('orders.company_id', $companyId)
            ->where('payments.status', 'COMPLETED')
            ->sum('payments.amount_base');

        $totalOrders = Order::where('company_id', $companyId)
            ->count();

        $totalCustomers = Customer::where('company_id', $companyId)
            ->count();

        $totalProducts = Product::where('company_id', $companyId)
            ->count();

        // مبيعات اليوم حسب وقت تسجيل الدفعة
        $todaySales = (float) DB::table('erp.payments')
            ->join('erp.orders', 'orders.order_id', '=', 'payments.order_id')
            ->where('orders.company_id', $companyId)
            ->where('payments.status', 'COMPLETED')
            ->where('payments.paid_at', '>=', $today)
            ->sum('payments.amount_base');

        $todayOrders = Order::where('company_id', $companyId)
            ->where('ordered_at', '>=', $today)
            ->count();

        $pendingDeliveries = Delivery::whereHas('order', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            })
            ->whereIn('status', ['pending', 'assigned', 'in_transit'])
            ->count();

       $lowStock = DB::table('erp.ingredients as i')
    ->leftJoinSub(
        DB::table('erp.inventory_balances')
            ->select('ingredient_id')
            ->selectRaw('SUM(quantity_on_hand) as total_quantity')
            ->groupBy('ingredient_id'),
        'stock',
        'stock.ingredient_id',
        '=',
        'i.ingredient_id'
    )
    ->where('i.company_id', $companyId)
    ->where('i.is_active', true)
    ->whereRaw('COALESCE(stock.total_quantity, 0) <= i.minimum_quantity')
    ->count();
      $unpaidInvoices = DB::table('erp.invoices as i')
    ->join('erp.orders as o', 'o.order_id', '=', 'i.order_id')
    ->where('o.company_id', $companyId)
    ->whereIn('i.status', ['UNPAID', 'PARTIAL'])
    ->count();

       $activeEmployees = Employee::where('company_id', $companyId)
    ->where('employment_status', 'ACTIVE')
    ->count();
        return response()->json([
            'status' => 'success',
            'data' => [
                'total_sales' => $totalSales,
                'total_orders' => $totalOrders,
                'total_customers' => $totalCustomers,
                'total_products' => $totalProducts,
                'today_sales' => $todaySales,
                'today_orders' => $todayOrders,
                'pending_deliveries' => $pendingDeliveries,
                'low_stock' => $lowStock,
                'unpaid_invoices' => $unpaidInvoices,
                'active_employees' => $activeEmployees,
            ],
        ]);
    }

    /**
     * مبيعات آخر 7 أيام
     * GET /api/v1/dashboard/sales-chart
     */
    public function salesChart(): JsonResponse
    {
        $companyId = auth()->user()->company_id;

        $from = now()->subDays(6)->startOfDay();

        // تجميع المبيعات حسب تاريخ استلام الدفعة
        $rows = DB::table('erp.payments')
            ->join('erp.orders', 'orders.order_id', '=', 'payments.order_id')
            ->where('orders.company_id', $companyId)
            ->where('payments.status', 'COMPLETED')
            ->where('payments.paid_at', '>=', $from)
            ->select(
                DB::raw('DATE(payments.paid_at) as date'),
                DB::raw('COUNT(DISTINCT payments.order_id) as orders_count'),
                DB::raw('SUM(payments.amount_base) as total_sales')
            )
            ->groupBy(DB::raw('DATE(payments.paid_at)'))
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        // إنشاء جميع أيام الأسبوع حتى الأيام التي لا تحتوي على مبيعات
        $days = [];

        for ($i = 6; $i >= 0; $i--) {
            $day = now()->subDays($i);
            $date = $day->toDateString();

            $days[] = [
                'date' => $date,
                'label' => $day->locale('ar')->dayName,
                'orders_count' => (int) ($rows[$date]->orders_count ?? 0),
                'total_sales' => (float) ($rows[$date]->total_sales ?? 0),
            ];
        }

        return response()->json([
            'status' => 'success',
            'data' => $days,
        ]);
    }

    /**
     * أفضل 5 منتجات مبيعاً
     * GET /api/v1/dashboard/top-products
     */
    public function topProducts(): JsonResponse
    {
        $companyId = auth()->user()->company_id;

        $products = DB::table('erp.order_items')
            ->join('erp.orders', 'orders.order_id', '=', 'order_items.order_id')
            ->join('erp.product_variants', 'product_variants.variant_id', '=', 'order_items.variant_id')
            ->join('erp.products', 'products.product_id', '=', 'product_variants.product_id')
            ->where('orders.company_id', $companyId)
            ->whereExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('erp.payments')
                    ->whereColumn('payments.order_id', 'orders.order_id')
                    ->where('payments.status', 'COMPLETED');
            })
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
            'data' => $products,
        ]);
    }
}
