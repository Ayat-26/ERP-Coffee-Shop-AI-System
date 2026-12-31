<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InvoiceItem extends Model
{
    protected $table = 'erp.invoice_items';

    protected $primaryKey = 'invoice_item_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'invoice_id',
        'order_item_id',
        'product_name_snapshot',
        'variant_name_snapshot',
        'quantity',
        'unit_price_tx',
        'discount_tx',
        'tax_tx',
        'line_total_tx',
        'unit_price_base',
        'notes',
    ];

    protected $casts = [
        'invoice_item_id' => 'integer',
        'invoice_id' => 'integer',
        'order_item_id' => 'integer',

        'quantity' => 'decimal:3',
        'unit_price_tx' => 'decimal:4',
        'discount_tx' => 'decimal:4',
        'tax_tx' => 'decimal:4',
        'line_total_tx' => 'decimal:4',
        'unit_price_base' => 'decimal:4',
    ];

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(
            Invoice::class,
            'invoice_id',
            'invoice_id'
        );
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(
            OrderItem::class,
            'order_item_id',
            'order_item_id'
        );
    }

    
}
