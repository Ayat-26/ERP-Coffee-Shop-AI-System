<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductPrice extends Model
{
    protected $table = 'product_prices';

    protected $primaryKey = 'product_price_id';

    public $timestamps = false;

    protected $fillable = [
        'price_list_id',
        'variant_id',
        'unit_price',
    ];

    protected function casts(): array
    {
        return [
            'price_list_id' => 'integer',
            'variant_id' => 'integer',
            'unit_price' => 'decimal:4',
        ];
    }

    public function priceList(): BelongsTo
    {
        return $this->belongsTo(
            PriceList::class,
            'price_list_id',
            'price_list_id'
        );
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(
            ProductVariant::class,
            'variant_id',
            'variant_id'
        );
    }
}