<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class ProductAddon extends Pivot
{
    protected $table = 'erp.product_addons';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'addon_id',
    ];

    protected $casts = [
        'product_id' => 'integer',
        'addon_id' => 'integer',
    ];
}
