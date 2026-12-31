<?php

    namespace App\Services\Invoice;

    use App\Models\Invoice;
    use App\Models\Order;
    use App\Services\Product\DocumentNumberService;
    use Illuminate\Support\Facades\DB;
    use RuntimeException;

    class InvoiceIssuanceService
    {
        public function __construct(
            protected DocumentNumberService $documentNumberService
        ) {
        }

        public function issueForOrder(Order $order): Invoice
        {
            return DB::transaction(function () use ($order) {

                $order = Order::query()
                    ->with('items')
                    ->lockForUpdate()
                    ->findOrFail($order->order_id);

                if ($order->status !== 'CONFIRMED') {
                    throw new RuntimeException(
                        'لا يمكن إصدار فاتورة لطلب غير مؤكد.'
                    );
                }

                $existingInvoice = Invoice::query()
                    ->where('order_id', $order->order_id)
                    ->lockForUpdate()
                    ->first();

                if ($existingInvoice) {

                    if ($existingInvoice->status === 'DRAFT') {

                        $invoiceNumber = $this->documentNumberService->generate(
                            (int) $order->company_id,
                            'SALES_INVOICE',
                            'INV'
                        );

                        $existingInvoice->update([
                            'invoice_no' => $invoiceNumber,
                            'issued_at' => now(),
                            'status' => 'ISSUED',
                        ]);
                    }

                    return $existingInvoice->load('items');
                }

                $invoiceNumber = $this->documentNumberService->generate(
                    (int) $order->company_id,
                    'SALES_INVOICE',
                    'INV'
                );

                $invoice = Invoice::create([
                    'order_id' => $order->order_id,
                    'invoice_no' => $invoiceNumber,
                    'issued_at' => now(),
                    'currency_code' => $order->currency_code,
                    'exchange_rate_to_base' => $order->exchange_rate_to_base,
                    'subtotal_tx' => $order->subtotal_tx,
                    'tax_tx' => $order->tax_tx,
                    'discount_tx' => $order->discount_tx,
                    'total_tx' => $order->total_tx,
                    'total_base' => $order->total_base,
                    'status' => 'ISSUED',
                ]);

                $invoiceItems = $order->items->map(function ($item) {
                    return [
                        'order_item_id' => $item->order_item_id,
                        'product_name_snapshot' => $item->product_name_snapshot,
                        'variant_name_snapshot' => $item->variant_name_snapshot,
                        'quantity' => $item->quantity,
                        'unit_price_tx' => $item->unit_price_tx,
                        'discount_tx' => $item->discount_tx,
                        'tax_tx' => $item->tax_tx,
                        'line_total_tx' => $item->line_total_tx,
                        'unit_price_base' => $item->unit_price_base,
                        'notes' => $item->notes,
                    ];
                })->all();

                $invoice->items()->createMany($invoiceItems);

                return $invoice->load('items');
            });
        }
    }
