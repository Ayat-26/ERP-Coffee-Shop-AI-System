<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PurchaseReturnLine extends Model
{
    protected $table = 'erp.purchase_return_lines';

    protected $primaryKey = 'return_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'purchase_return_id',
        'ingredient_id',
        'quantity',
        'unit_cost_tx',
    ];

    protected function casts(): array
    {
        return [
            'return_line_id' => 'integer',
            'purchase_return_id' => 'integer',
            'ingredient_id' => 'integer',
            'quantity' => 'decimal:4',
            'unit_cost_tx' => 'decimal:6',
        ];
    }

    public function purchaseReturn(): BelongsTo
    {
        return $this->belongsTo(
            PurchaseReturn::class,
            'purchase_return_id',
            'purchase_return_id'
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
