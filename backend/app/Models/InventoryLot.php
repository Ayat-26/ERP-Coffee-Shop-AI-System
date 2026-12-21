<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryLot extends Model
{
    use HasFactory;

    protected $table = 'erp.inventory_lots';

    protected $primaryKey = 'lot_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'warehouse_id',
        'ingredient_id',
        'lot_no',
        'received_date',
        'expiry_date',
        'quantity_received',
        'quantity_remaining',
        'unit_cost_base',
        'supplier_id',
    ];

protected $casts = [
    'lot_id' => 'integer',
    'warehouse_id' => 'integer',
    'ingredient_id' => 'integer',
    'supplier_id' => 'integer',

    'received_date' => 'date',
    'expiry_date' => 'date',

    'quantity_received' => 'decimal:4',
    'quantity_remaining' => 'decimal:4',
    'unit_cost_base' => 'decimal:6',
];

  
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'warehouse_id',
            'warehouse_id'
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

  
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(
            Supplier::class,
            'supplier_id',
            'supplier_id'
        );
    }

    
    public function inventoryTransactions(): HasMany
    {
        return $this->hasMany(
            InventoryTransaction::class,
            'lot_id',
            'lot_id'
        );
    }
}
