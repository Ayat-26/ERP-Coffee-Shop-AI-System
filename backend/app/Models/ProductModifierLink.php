<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

class ProductModifierLink extends Pivot
{
    protected $table = 'erp.product_modifier_links';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'modifier_id',
    ];

    protected $casts = [
        'product_id' => 'integer',
        'modifier_id' => 'integer',
    ];

   
    public function product(): BelongsTo
    {
        return $this->belongsTo(
            Product::class,
            'product_id',
            'product_id'
        );
    }

   
    public function modifier(): BelongsTo
    {
        return $this->belongsTo(
            ProductModifier::class,
            'modifier_id',
            'modifier_id'
        );
    }
}
