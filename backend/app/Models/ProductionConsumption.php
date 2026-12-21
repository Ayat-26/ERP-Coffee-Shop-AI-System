<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionConsumption extends Model
{
    protected $table = 'erp.production_consumptions';

    protected $primaryKey = 'consumption_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'work_order_id',
        'ingredient_id',
        'quantity_planned',
        'quantity_actual',
    ];

    protected $casts = [
        'consumption_id' => 'integer',
        'work_order_id' => 'integer',
        'ingredient_id' => 'integer',
        'quantity_planned' => 'decimal:4',
        'quantity_actual' => 'decimal:4',
    ];

    /**
     * أمر الإنتاج المرتبط بالاستهلاك.
     */
    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(
            ProductionWorkOrder::class,
            'work_order_id',
            'work_order_id'
        );
    }

    /**
     * المكون أو المادة الخام المستهلكة.
     */
    public function ingredient(): BelongsTo
    {
        return $this->belongsTo(
            Ingredient::class,
            'ingredient_id',
            'ingredient_id'
        );
    }
}
