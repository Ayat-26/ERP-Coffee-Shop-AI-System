<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecipeIngredient extends Model
{
    use HasFactory;

    protected $table = 'erp.recipe_ingredients';

    protected $primaryKey = 'recipe_ingredient_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'recipe_id',
        'ingredient_id',
        'quantity_required',
        'uom_id',
        'wastage_percent',
    ];

    protected $casts = [
        'recipe_ingredient_id' => 'integer',
        'recipe_id' => 'integer',
        'ingredient_id' => 'integer',
        'quantity_required' => 'decimal:4',
        'uom_id' => 'integer',
        'wastage_percent' => 'decimal:4',
    ];

    public function recipe(): BelongsTo
    {
        return $this->belongsTo(
            Recipe::class,
            'recipe_id',
            'recipe_id'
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

    public function unit(): BelongsTo
    {
        return $this->belongsTo(
            UnitOfMeasure::class,
            'uom_id',
            'uom_id'
        );
    }
}
