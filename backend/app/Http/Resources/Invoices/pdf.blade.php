
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>فاتورة مبيعات</title>

    <style>
        @page {
            size: A5 portrait;
            margin: 12mm;
        }

        body {
            font-family: "DejaVu Sans", sans-serif;
            direction: rtl;
            text-align: right;
            color: #30251f;
            font-size: 10px;
            line-height: 1.8;
        }

        .header {
            text-align: center;
            border-bottom: 2px solid #65432f;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }

        .brand {
            color: #65432f;
            font-size: 21px;
            font-weight: bold;
        }

        .subtitle {
            color: #88766a;
            font-size: 11px;
        }

        .invoice-title {
            text-align: center;
            font-size: 17px;
            font-weight: bold;
            margin: 15px 0;
            color: #65432f;
        }

        .info {
            width: 100%;
            margin-bottom: 15px;
        }

        .info td {
            padding: 3px;
        }

        table.items {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        .items th {
            background: #65432f;
            color: white;
            padding: 7px 4px;
            font-size: 9px;
        }

        .items td {
            border-bottom: 1px solid #e8e0da;
            padding: 7px 4px;
            text-align: center;
        }

        .totals {
            width: 65%;
            margin-right: auto;
            margin-top: 15px;
        }

        .totals td {
            padding: 4px;
        }

        .grand-total {
            background: #fcf6ec;
            color: #65432f;
            font-weight: bold;
            font-size: 12px;
        }

        .footer {
            border-top: 1px solid #ddd;
            margin-top: 25px;
            padding-top: 10px;
            text-align: center;
            color: #88766a;
            font-size: 9px;
        }

        .muted {
            color: #88766a;
        }
    </style>
</head>

<body>

    <div class="header">
        <div class="brand">مقهى النموذج</div>
        <div class="subtitle">نشكركم لاختياركم لنا</div>
    </div>

    <div class="invoice-title">فاتورة مبيعات</div>

    <table class="info">
        <tr>
            <td><strong>رقم الفاتورة:</strong>
                {{ $invoice->invoice_no ?? 'مسودة' }}
            </td>
            <td><strong>الحالة:</strong>
                {{ $invoice->status }}
            </td>
        </tr>
        <tr>
            <td><strong>التاريخ:</strong>
                {{ $invoice->issued_at?->format('Y-m-d') ?? 'غير محدد' }}
            </td>
            <td><strong>رقم الطلب:</strong>
                {{ $invoice->order?->order_no ?? '-' }}
            </td>
        </tr>
        <tr>
            <td colspan="2">
                <strong>العميل:</strong>
                {{ $invoice->order?->customer?->full_name ?? 'عميل نقدي' }}
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th>الصنف</th>
                <th>الكمية</th>
                <th>السعر</th>
                <th>الخصم</th>
                <th>الإجمالي</th>
            </tr>
        </thead>
        <tbody>
            @foreach($invoice->items as $item)
                <tr>
                    <td>
                        {{ $item->product_name_snapshot }}
                        @if($item->variant_name_snapshot)
                            <br>
                            <span class="muted">
                                {{ $item->variant_name_snapshot }}
                            </span>
                        @endif
                    </td>
                    <td>{{ number_format((float) $item->quantity, 3) }}</td>
                    <td>{{ number_format((float) $item->unit_price_tx, 2) }}</td>
                    <td>{{ number_format((float) $item->discount_tx, 2) }}</td>
                    <td>{{ number_format((float) $item->line_total_tx, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        <tr>
            <td>المجموع الفرعي</td>
            <td>{{ number_format((float) $invoice->subtotal_tx, 2) }}</td>
        </tr>
        <tr>
            <td>الخصم</td>
            <td>{{ number_format((float) $invoice->discount_tx, 2) }}</td>
        </tr>
        <tr>
            <td>الضريبة</td>
            <td>{{ number_format((float) $invoice->tax_tx, 2) }}</td>
        </tr>
        <tr class="grand-total">
            <td>الإجمالي النهائي</td>
            <td>
                {{ number_format((float) $invoice->total_tx, 2) }}
                {{ $invoice->currency_code }}
            </td>
        </tr>
    </table>

    <div class="footer">
        شكرًا لزيارتكم، نتمنى لكم يومًا سعيدًا.
    </div>

</body>
</html>
