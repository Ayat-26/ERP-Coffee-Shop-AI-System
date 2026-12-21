<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IngredientSubstitution extends Model
{
    use HasFactory;

    protected $table = 'erp.ingredient_substitutions';

    protected $primaryKey = 'substitution_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'ingredient_id',
        'substitute_ingredient_id',
        'conversion_factor',
        'notes',
    ];

    protected $casts = [
        'substitution_id' => 'integer',
        'company_id' => 'integer',
        'ingredient_id' => 'integer',
        'substitute_ingredient_id' => 'integer',
        'conversion_factor' => 'decimal:6',
    ];

  
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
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

    
    public function substituteIngredient(): BelongsTo
    {
        return $this->belongsTo(
            Ingredient::class,
            'substitute_ingredient_id',
            'ingredient_id'
        );
    }
}
