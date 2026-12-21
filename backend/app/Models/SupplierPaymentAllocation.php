<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SupplierPaymentAllocation extends Model
{
    protected $table = 'erp.supplier_payment_allocations';

    protected $primaryKey = 'supplier_payment_allocation_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'supplier_payment_id',
        'supplier_invoice_id',
        'allocated_amount_tx',
        'allocated_amount_base',
    ];

    protected $casts = [
        'supplier_payment_allocation_id' => 'integer',
        'supplier_payment_id' => 'integer',
        'supplier_invoice_id' => 'integer',
        'allocated_amount_tx' => 'decimal:4',
        'allocated_amount_base' => 'decimal:4',
    ];

    public function supplierPayment(): BelongsTo
    {
        return $this->belongsTo(
            SupplierPayment::class,
            'supplier_payment_id',
            'supplier_payment_id'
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
}
