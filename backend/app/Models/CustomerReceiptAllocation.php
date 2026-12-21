<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerReceiptAllocation extends Model
{
    protected $table = 'erp.customer_receipt_allocations';

    protected $primaryKey = 'allocation_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'customer_receipt_id',
        'invoice_id',
        'allocated_amount_tx',
        'allocated_amount_base',
    ];

    protected $casts = [
        'customer_receipt_id' => 'integer',
        'invoice_id' => 'integer',
        'allocated_amount_tx' => 'decimal:4',
        'allocated_amount_base' => 'decimal:4',
    ];

    public function customerReceipt(): BelongsTo
    {
        return $this->belongsTo(
            CustomerReceipt::class,
            'customer_receipt_id',
            'customer_receipt_id'
        );
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(
            Invoice::class,
            'invoice_id',
            'invoice_id'
        );
    }
}