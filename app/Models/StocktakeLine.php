<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StocktakeLine extends Model
{
    use HasFactory;

    protected $table = 'erp.stocktake_lines';

    protected $primaryKey = 'stocktake_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'stocktake_id',
        'ingredient_id',
        'system_quantity',
        'counted_quantity',
        'variance_quantity',
    ];

    protected $casts = [
        'stocktake_line_id' => 'integer',
        'stocktake_id' => 'integer',
        'ingredient_id' => 'integer',
    ];

   
    public function stocktake(): BelongsTo
    {
        return $this->belongsTo(
            Stocktake::class,
            'stocktake_id',
            'stocktake_id'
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
