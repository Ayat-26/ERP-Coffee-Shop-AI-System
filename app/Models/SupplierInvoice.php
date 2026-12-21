<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupplierInvoice extends Model
{
    protected $table = 'erp.supplier_invoices';

    protected $primaryKey = 'supplier_invoice_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'supplier_id',
        'purchase_order_id',
        'supplier_invoice_no',
        'invoice_date',
        'due_date',
        'currency_code',
        'exchange_rate_to_base',
        'total_tx',
        'total_base',
        'status',
    ];

    protected $casts = [
        'supplier_invoice_id' => 'integer',
        'supplier_id' => 'integer',
        'purchase_order_id' => 'integer',
        'invoice_date' => 'date',
        'due_date' => 'date',
        'exchange_rate_to_base' => 'decimal:10',
        'total_tx' => 'decimal:4',
        'total_base' => 'decimal:4',
    ];

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(
            Supplier::class,
            'supplier_id',
            'supplier_id'
        );
    }

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(
            PurchaseOrder::class,
            'purchase_order_id',
            'purchase_order_id'
        );
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }

    public function supplierPayments(): HasMany
    {
        return $this->hasMany(
            SupplierPayment::class,
            'supplier_invoice_id',
            'supplier_invoice_id'
        );
    }

    public function paymentAllocations(): HasMany
    {
        return $this->hasMany(
            SupplierPaymentAllocation::class,
            'supplier_invoice_id',
            'supplier_invoice_id'
        );
    }
}

