<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReorderRule extends Model
{
    protected $table = 'reorder_rules';

    protected $primaryKey = 'reorder_rule_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'warehouse_id',
        'ingredient_id',
        'min_level',
        'max_level',
        'reorder_quantity',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'company_id' => 'integer',
            'warehouse_id' => 'integer',
            'ingredient_id' => 'integer',
            'min_level' => 'decimal:4',
            'max_level' => 'decimal:4',
            'reorder_quantity' => 'decimal:4',
            'is_active' => 'boolean',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'warehouse_id',
            'warehouse_id'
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