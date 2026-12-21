<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryTransaction extends Model
{
    use HasFactory;

    protected $table = 'erp.inventory_transactions';

    protected $primaryKey = 'inventory_transaction_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'warehouse_id',
        'ingredient_id',
        'lot_id',
        'transaction_type',
        'quantity',
        'unit_cost_base',
        'source_module',
        'source_type',
        'source_id',
        'reference_no',
        'idempotency_key',
        'created_by',
        'status',
        'reversal_of_id',
    ];

protected $casts = [
    'inventory_transaction_id' => 'integer',
    'warehouse_id' => 'integer',
    'ingredient_id' => 'integer',
    'lot_id' => 'integer',
    'source_id' => 'integer',
    'created_by' => 'integer',
    'reversal_of_id' => 'integer',

    'quantity' => 'decimal:4',
    'unit_cost_base' => 'decimal:6',

    'created_at' => 'datetime',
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

    public function lot(): BelongsTo
    {
        return $this->belongsTo(
            InventoryLot::class,
            'lot_id',
            'lot_id'
        );
    }

   
    public function creator(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'created_by',
            'user_id'
        );
    }

   
    public function reversalOf(): BelongsTo
    {
        return $this->belongsTo(
            self::class,
            'reversal_of_id',
            'inventory_transaction_id'
        );
    }

    
    public function reversals(): HasMany
    {
        return $this->hasMany(
            self::class,
            'reversal_of_id',
            'inventory_transaction_id'
        );
    }
}
