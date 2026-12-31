<?php

namespace App\Http\Controllers\Api\V1\Sales;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\Order;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\InvoiceItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InvoiceController extends Controller
{
    /**
     * عرض الفواتير والإحصائيات.
     */
    public function index(Request $request): JsonResponse
    {
        $companyId = (int) $request->user()->company_id;

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],
            'status' => [
                'nullable',
                'in:DRAFT,ISSUED,PAID,PART_PAID,VOID,REFUNDED',
            ],
            'branch_id' => ['nullable', 'integer', 'min:1'],
            'date_from' => ['nullable', 'date'],
            'date_to' => [
                'nullable',
                'date',
                'after_or_equal:date_from',
            ],
            'per_page' => [
                'nullable',
                'integer',
                'min:1',
                'max:100',
            ],
        ]);

        $baseQuery = Invoice::query()
            ->whereHas('order', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            });

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'draft' => (clone $baseQuery)
            ->where('status', 'DRAFT')
            ->count(),

            'issued' => (clone $baseQuery)
                ->where('status', 'ISSUED')
                ->count(),

            'paid' => (clone $baseQuery)
                ->where('status', 'PAID')
                ->count(),

            'part_paid' => (clone $baseQuery)
                ->where('status', 'PART_PAID')
                ->count(),

            'void' => (clone $baseQuery)
                ->where('status', 'VOID')
                ->count(),

        'total_amount' => (clone $baseQuery)
    ->whereNotIn('status', ['DRAFT', 'VOID', 'REFUNDED'])
    ->sum('total_tx'),
        ];

        $query = (clone $baseQuery)
            ->with([
                'currency',
                'order.branch',
                'order.customer',
            ]);

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->where('invoice_no', 'ilike', "%{$search}%")
                    ->orWhereHas('order', function ($orderQuery) use ($search) {
                        $orderQuery
                            ->where('order_no', 'ilike', "%{$search}%")
                            ->orWhereHas('customer', function ($customerQuery) use ($search) {
                                $customerQuery->where(
                                    'full_name',
                                    'ilike',
                                    "%{$search}%"
                                );
                            });
                    });
            });
        }

        if (!empty($validated['status'])) {
            $query->where('status', $validated['status']);
        }

        if (!empty($validated['branch_id'])) {
            $query->whereHas('order', function ($orderQuery) use ($validated) {
                $orderQuery->where(
                    'branch_id',
                    $validated['branch_id']
                );
            });
        }

        if (!empty($validated['date_from'])) {
            $query->whereDate(
                'issued_at',
                '>=',
                $validated['date_from']
            );
        }

        if (!empty($validated['date_to'])) {
            $query->whereDate(
                'issued_at',
                '<=',
                $validated['date_to']
            );
        }

        $invoices = $query
          ->orderByRaw('issued_at DESC NULLS LAST')
->orderByDesc('created_at')
->orderByDesc('invoice_id')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب الفواتير بنجاح.',
            'data' => [
                'items' => $invoices->items(),
                'pagination' => [
                    'current_page' => $invoices->currentPage(),
                    'last_page' => $invoices->lastPage(),
                    'per_page' => $invoices->perPage(),
                    'total' => $invoices->total(),
                ],
                'stats' => $stats,
            ],
        ]);
    }


/**
 * جلب الفاتورة المرتبطة برقم الطلب.
 */
public function showByOrder(Request $request, int $orderId): JsonResponse
{
    $companyId = (int) $request->user()->company_id;

    $invoice = Invoice::query()
        ->where('order_id', $orderId)
        ->whereHas('order', function ($query) use ($companyId) {
            $query->where('company_id', $companyId);
        })
        ->with([
            'currency',
            'items',
            'order.branch',
            'order.customer',
            'order.cashier:employee_id,employee_no,first_name,last_name',
            'order.payments',
        ])
        ->firstOrFail();

    return response()->json([
        'status' => 'success',
        'message' => 'تم جلب فاتورة الطلب بنجاح.',
        'data' => $invoice,
    ]);
}


    /**
     * عرض تفاصيل فاتورة وبنودها.
     */
    public function show(Request $request, int $invoiceId): JsonResponse
    {
        $companyId = (int) $request->user()->company_id;

        $invoice = Invoice::query()
            ->whereHas('order', function ($query) use ($companyId) {
                $query->where('company_id', $companyId);
            })
            ->with([
                'currency',
                'items',
                'order.branch',
                'order.customer',
                'order.cashier:employee_id,employee_no,first_name,last_name',
                'order.payments',
            ])
            ->where('invoice_id', $invoiceId)
            ->firstOrFail();

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب تفاصيل الفاتورة بنجاح.',
            'data' => $invoice,
        ]);
    }


/**
 * تصدير الفاتورة بصيغة PDF بحجم A5.
 */
public function pdf(Request $request, int $invoiceId)
{
    $companyId = (int) $request->user()->company_id;

    $invoice = Invoice::query()
        ->whereHas('order', function ($query) use ($companyId) {
            $query->where('company_id', $companyId);
        })
        ->with([
            'currency',
            'items',
            'order.branch',
            'order.customer',
        ])
        ->where('invoice_id', $invoiceId)
        ->firstOrFail();

      app('view')->addLocation(app_path('Http/Resources'));

return \MostafaMoknaa\ArabicPdf\Facades\ArabicPdf::loadView(
    'Invoices.pdf',
    compact('invoice')
)
    ->setPaper('a5', 'portrait')
    ->stream(
        ($invoice->invoice_no ?? 'invoice-' . $invoice->invoice_id) . '.pdf'
    );
}





    /**
     * عرض الطلبات المؤكدة التي لم تصدر لها فواتير.
     */
    public function availableOrders(Request $request): JsonResponse
    {
        $companyId = (int) $request->user()->company_id;

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],
            'branch_id' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

       $query = Order::query()
    ->where('company_id', $companyId)
    ->where('status', 'CONFIRMED')
    ->whereDoesntHave('invoice')
    ->whereDoesntHave('payments', function ($paymentQuery) {
        $paymentQuery->where('status', 'COMPLETED');
    })
    ->with([
            'branch',
            'customer',
            'items',
            ]);

        if (!empty($validated['search'])) {
            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {
                $q->where('order_no', 'ilike', "%{$search}%")
                    ->orWhereHas('customer', function ($customerQuery) use ($search) {
                        $customerQuery->where(
                            'full_name',
                            'ilike',
                            "%{$search}%"
                        );
                    });
            });
        }

        if (!empty($validated['branch_id'])) {
            $query->where('branch_id', $validated['branch_id']);
        }

        $orders = $query
            ->orderByDesc('ordered_at')
            ->orderByDesc('order_id')
            ->paginate($validated['per_page'] ?? 10);

        return response()->json([
            'status' => 'success',
            'message' => 'تم جلب الطلبات المتاحة للفوترة بنجاح.',
            'data' => [
                'items' => $orders->items(),
                'pagination' => [
                    'current_page' => $orders->currentPage(),
                    'last_page' => $orders->lastPage(),
                    'per_page' => $orders->perPage(),
                    'total' => $orders->total(),
                ],
            ],
        ]);
    }




}
