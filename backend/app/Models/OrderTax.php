<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderTax extends Model
{
    protected $table = 'erp.order_taxes';

    protected $primaryKey = 'order_tax_id';

    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'tax_rate_id',
        'taxable_amount_tx',
        'tax_amount_tx',
    ];

    protected $casts = [
        'order_tax_id' => 'integer',
        'order_id' => 'integer',
        'tax_rate_id' => 'integer',

        'taxable_amount_tx' => 'decimal:4',
        'tax_amount_tx' => 'decimal:4',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(
            Order::class,
            'order_id',
            'order_id'
        );
    }

    public function taxRate(): BelongsTo
    {
        return $this->belongsTo(
            TaxRate::class,
            'tax_rate_id',
            'tax_rate_id'
        );
    }
}
