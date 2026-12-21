<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ingredient extends Model
{
    use HasFactory;

    protected $table = 'erp.ingredients';

    protected $primaryKey = 'ingredient_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'ingredient_code',
        'ingredient_name',
        'stock_uom_id',
        'minimum_quantity',
        'is_active',
    ];

    protected $casts = [
        'ingredient_id' => 'integer',
        'company_id' => 'integer',
        'stock_uom_id' => 'integer',
        'minimum_quantity' => 'decimal:2',
        'is_active' => 'boolean',
    ];

   
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

  
    public function stockUnit(): BelongsTo
    {
        return $this->belongsTo(
            UnitOfMeasure::class,
            'stock_uom_id',
            'uom_id'
        );
    }
}
