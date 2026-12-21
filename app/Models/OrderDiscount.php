<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderDiscount extends Model
{
    protected $table = 'erp.order_discounts';

    protected $primaryKey = 'order_discount_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'discount_id',
        'coupon_id',
        'amount_tx',
    ];

    protected function casts(): array
    {
        return [
            'order_discount_id' => 'integer',
            'order_id' => 'integer',
            'discount_id' => 'integer',
            'coupon_id' => 'integer',
            'amount_tx' => 'decimal:4',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(
            Order::class,
            'order_id',
            'order_id'
        );
    }

    public function discount(): BelongsTo
    {
        return $this->belongsTo(
            Discount::class,
            'discount_id',
            'discount_id'
        );
    }

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(
            Coupon::class,
            'coupon_id',
            'coupon_id'
        );
    }
}
