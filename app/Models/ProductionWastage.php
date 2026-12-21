<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionWastage extends Model
{
    protected $table = 'erp.production_wastage';

    protected $primaryKey = 'production_wastage_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'work_order_id',
        'ingredient_id',
        'quantity',
        'reason',
    ];

    protected $casts = [
        'production_wastage_id' => 'integer',
        'work_order_id'         => 'integer',
        'ingredient_id'         => 'integer',
        'quantity'              => 'decimal:4',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(
            ProductionWorkOrder::class,
            'work_order_id',
            'work_order_id'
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
