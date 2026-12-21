<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $table = 'erp.order_items';

    protected $primaryKey = 'order_item_id';

    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'variant_id',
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
        'order_item_id' => 'integer',
        'order_id' => 'integer',
        'variant_id' => 'integer',

        'quantity' => 'decimal:3',
        'unit_price_tx' => 'decimal:4',
        'discount_tx' => 'decimal:4',
        'tax_tx' => 'decimal:4',
        'line_total_tx' => 'decimal:4',
        'unit_price_base' => 'decimal:4',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'variant_id', 'variant_id');
    }
}
