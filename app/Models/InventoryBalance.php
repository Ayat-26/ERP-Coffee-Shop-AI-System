<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryBalance extends Model
{
    use HasFactory;

    protected $table = 'erp.inventory_balances';

    protected $primaryKey = 'inventory_balance_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'warehouse_id',
        'ingredient_id',
        'quantity_on_hand',
        'quantity_reserved',
        'average_cost_base',
        'updated_at',
    ];

protected $casts = [
    'inventory_balance_id' => 'integer',
    'warehouse_id' => 'integer',
    'ingredient_id' => 'integer',

    'quantity_on_hand' => 'decimal:4',
    'quantity_reserved' => 'decimal:4',
    'average_cost_base' => 'decimal:6',

    'updated_at' => 'datetime',
];

   
    public function ingredient(): BelongsTo
    {
        return $this->belongsTo(
            Ingredient::class,
            'ingredient_id',
            'ingredient_id'
        );
    }

   
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'warehouse_id',
            'warehouse_id'
        );
    }
}
