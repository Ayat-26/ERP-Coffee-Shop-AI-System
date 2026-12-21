<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Recipe extends Model
{
    use HasFactory;

    protected $table = 'erp.recipes';

    protected $primaryKey = 'recipe_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'variant_id',
        'recipe_version',
        'output_quantity',
        'output_uom_id',
        'effective_from',
        'effective_to',
        'is_active',
    ];

    protected $casts = [
        'recipe_id' => 'integer',
        'variant_id' => 'integer',
        'recipe_version' => 'integer',
        'output_quantity' => 'decimal:4',
        'output_uom_id' => 'integer',
        'effective_from' => 'date',
        'effective_to' => 'date',
        'is_active' => 'boolean',
    ];

    public function variant(): BelongsTo
    {
        return $this->belongsTo(
            ProductVariant::class,
            'variant_id',
            'variant_id'
        );
    }

    public function outputUnit(): BelongsTo
    {
        return $this->belongsTo(
            UnitOfMeasure::class,
            'output_uom_id',
            'uom_id'
        );
    }

    public function ingredients(): HasMany
    {
        return $this->hasMany(
            RecipeIngredient::class,
            'recipe_id',
            'recipe_id'
        );
    }
}
