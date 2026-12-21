<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SupplierProduct extends Model
{
    protected $table = 'erp.supplier_products';

    protected $primaryKey = 'supplier_product_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'supplier_id',
        'ingredient_id',
        'supplier_sku',
        'last_unit_cost',
        'lead_time_days',
    ];

    protected $casts = [
        'supplier_product_id' => 'integer',
        'supplier_id' => 'integer',
        'ingredient_id' => 'integer',
        'last_unit_cost' => 'decimal:6',
        'lead_time_days' => 'integer',
    ];

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(
            Supplier::class,
            'supplier_id',
            'supplier_id'
        );
    }

    public function ingredient(): BelongsTo
    {
        return $this->belongsTo(
            Ingredient::class,
            'ingredient_id',
            'ingredient_id'
        );
    }
}
