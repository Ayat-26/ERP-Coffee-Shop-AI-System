<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockAdjustmentLine extends Model
{
    use HasFactory;

    protected $table = 'erp.stock_adjustment_lines';

    protected $primaryKey = 'adjustment_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'adjustment_id',
        'ingredient_id',
        'quantity_delta',
        'unit_cost_base',
    ];

    protected $casts = [
        'adjustment_line_id' => 'integer',
        'adjustment_id' => 'integer',
        'ingredient_id' => 'integer',
    ];

    
    public function adjustment(): BelongsTo
    {
        return $this->belongsTo(
            StockAdjustment::class,
            'adjustment_id',
            'adjustment_id'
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
