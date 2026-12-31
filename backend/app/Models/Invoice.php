<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    protected $table = 'erp.invoices';

    protected $primaryKey = 'invoice_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = true;

    protected $fillable = [
        'order_id',
        'invoice_no',
        'issued_at',
        'currency_code',
        'exchange_rate_to_base',
        'subtotal_tx',
        'tax_tx',
        'discount_tx',
        'total_tx',
        'total_base',
        'status',
    ];

    protected $casts = [
        'invoice_id' => 'integer',
        'order_id' => 'integer',
        'issued_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime', 
        'exchange_rate_to_base' => 'decimal:10',
        'subtotal_tx' => 'decimal:4',
        'tax_tx' => 'decimal:4',
        'discount_tx' => 'decimal:4',
        'total_tx' => 'decimal:4',
        'total_base' => 'decimal:4',
    ];

  

    public function order(): BelongsTo
    {
        return $this->belongsTo(
            Order::class,
            'order_id',
            'order_id'
        );
    }
    public function items(): HasMany
{
    return $this->hasMany(
        InvoiceItem::class,
        'invoice_id',
        'invoice_id'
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

    public function receiptAllocations(): HasMany
    {
        return $this->hasMany(
            CustomerReceiptAllocation::class,
            'invoice_id',
            'invoice_id'
        );
    }

    public function customerReceiptAllocations(): HasMany
{
    return $this->hasMany(
        CustomerReceiptAllocation::class,
        'invoice_id',
        'invoice_id'
    );
}
}
