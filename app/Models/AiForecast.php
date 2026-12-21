<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiForecast extends Model
{
    protected $table = 'erp.ai_forecasts';

    protected $primaryKey = 'forecast_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'execution_id',
        'branch_id',
        'forecast_target',
        'product_id',
        'ingredient_id',
        'forecast_date',
        'predicted_value',
        'actual_value',
        'currency_code',
        'confidence_score',
        'lower_bound',
        'upper_bound',
    ];

    protected $casts = [
        'execution_id' => 'integer',
        'branch_id' => 'integer',
        'product_id' => 'integer',
        'ingredient_id' => 'integer',
        'forecast_date' => 'date',
        'predicted_value' => 'decimal:4',
        'actual_value' => 'decimal:4',
        'confidence_score' => 'decimal:5',
        'lower_bound' => 'decimal:4',
        'upper_bound' => 'decimal:4',
    ];

    public function execution(): BelongsTo
    {
        return $this->belongsTo(
            AiModelExecution::class,
            'execution_id',
            'execution_id'
        );
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(
            Product::class,
            'product_id',
            'product_id'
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

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }
}
