<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItemAddon extends Model
{
    protected $table = 'order_item_addons';

    protected $primaryKey = 'order_item_addon_id';

    public $timestamps = false;

    protected $fillable = [
        'order_item_id',
        'addon_id',
        'addon_name_snapshot',
        'quantity',
        'unit_price_tx',
    ];

    protected function casts(): array
    {
        return [
            'order_item_id' => 'integer',
            'addon_id' => 'integer',
            'quantity' => 'decimal:4',
            'unit_price_tx' => 'decimal:4',
        ];
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(
            OrderItem::class,
            'order_item_id',
            'order_item_id'
        );
    }

    public function addon(): BelongsTo
    {
        return $this->belongsTo(
            Addon::class,
            'addon_id',
            'addon_id'
        );
    }
}