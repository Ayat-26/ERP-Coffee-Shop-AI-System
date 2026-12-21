<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockReservation extends Model
{
    use HasFactory;

    protected $table = 'erp.stock_reservations';

    protected $primaryKey = 'reservation_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'warehouse_id',
        'ingredient_id',
        'quantity_reserved',
        'source_module',
        'source_type',
        'source_id',
        'status',
        'expires_at',
    ];

protected $casts = [
    'reservation_id' => 'integer',
    'warehouse_id' => 'integer',
    'ingredient_id' => 'integer',
    'source_id' => 'integer',
    'quantity_reserved' => 'decimal:4',
    'expires_at' => 'datetime',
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

 
    public function isActive(): bool
    {
        return $this->status === 'ACTIVE';
    }

   
    public function isExpired(): bool
    {
        return $this->expires_at !== null
            && $this->expires_at->isPast();
    }
}
