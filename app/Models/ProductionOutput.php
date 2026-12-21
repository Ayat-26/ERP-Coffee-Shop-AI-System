<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductionOutput extends Model
{
    protected $table = 'erp.production_outputs';

    protected $primaryKey = 'production_output_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'work_order_id',
        'product_id',
        'quantity_produced',
        'unit_cost_base',
    ];

    protected $casts = [
        'production_output_id' => 'integer',
        'work_order_id' => 'integer',
        'product_id' => 'integer',
        'quantity_produced' => 'decimal:4',
        'unit_cost_base' => 'decimal:6',
    ];

    /**
     * أمر الإنتاج المرتبط بالمخرج.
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
     * المنتج الناتج عن عملية الإنتاج.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(
            Product::class,
            'product_id',
            'product_id'
        );
    }
}
