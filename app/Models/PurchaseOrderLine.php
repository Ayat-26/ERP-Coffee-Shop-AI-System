<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseOrderLine extends Model
{
    protected $table = 'erp.purchase_order_lines';

    protected $primaryKey = 'purchase_order_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'purchase_order_id',
        'ingredient_id',
        'quantity_ordered',
        'unit_cost_tx',
        'line_total_tx',
    ];

    protected function casts(): array
    {
        return [
            'purchase_order_line_id' => 'integer',
            'purchase_order_id' => 'integer',
            'ingredient_id' => 'integer',
            'quantity_ordered' => 'decimal:4',
            'unit_cost_tx' => 'decimal:6',
            'line_total_tx' => 'decimal:4',
        ];
    }

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(
            PurchaseOrder::class,
            'purchase_order_id',
            'purchase_order_id'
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
    public function goodsReceiptLines(): HasMany
{
    return $this->hasMany(
        GoodsReceiptLine::class,
        'purchase_order_line_id',
        'purchase_order_line_id'
    );
}
}
