<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupplierPayment extends Model
{
    protected $table = 'erp.supplier_payments';

    protected $primaryKey = 'supplier_payment_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'supplier_id',
        'supplier_invoice_id',
        'payment_date',
        'currency_code',
        'exchange_rate_to_base',
        'amount_tx',
        'amount_base',
        'payment_method',
        'reference_no',
        'status',
    ];

    protected $casts = [
        'supplier_payment_id' => 'integer',
        'supplier_id' => 'integer',
        'supplier_invoice_id' => 'integer',
        'payment_date' => 'date',
        'exchange_rate_to_base' => 'decimal:10',
        'amount_tx' => 'decimal:4',
        'amount_base' => 'decimal:4',
    ];

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(
            Supplier::class,
            'supplier_id',
            'supplier_id'
        );
    }

    public function supplierInvoice(): BelongsTo
    {
        return $this->belongsTo(
            SupplierInvoice::class,
            'supplier_invoice_id',
            'supplier_invoice_id'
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

    public function allocations(): HasMany
    {
        return $this->hasMany(
            SupplierPaymentAllocation::class,
            'supplier_payment_id',
            'supplier_payment_id'
        );
    }
    
}

