<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Coupon extends Model
{
    protected $table = 'coupons';

    protected $primaryKey = 'coupon_id';

    public $timestamps = false;

    protected $fillable = [
        'discount_id',
        'coupon_code',
        'usage_limit',
        'usage_count',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'discount_id' => 'integer',
            'usage_limit' => 'integer',
            'usage_count' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function discount(): BelongsTo
    {
        return $this->belongsTo(
            Discount::class,
            'discount_id',
            'discount_id'
        );
    }

    public function orderDiscounts(): HasMany
{
    return $this->hasMany(
        OrderDiscount::class,
        'coupon_id',
        'coupon_id'
    );
}
}