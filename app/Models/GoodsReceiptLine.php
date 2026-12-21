<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GoodsReceiptLine extends Model
{
    protected $table = 'erp.goods_receipt_lines';

    protected $primaryKey = 'goods_receipt_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'goods_receipt_id',
        'purchase_order_line_id',
        'ingredient_id',
        'quantity_received',
        'unit_cost_tx',
        'lot_no',
        'expiry_date',
    ];

    protected function casts(): array
    {
        return [
            'goods_receipt_line_id' => 'integer',
            'goods_receipt_id' => 'integer',
            'purchase_order_line_id' => 'integer',
            'ingredient_id' => 'integer',
            'quantity_received' => 'decimal:4',
            'unit_cost_tx' => 'decimal:6',
            'expiry_date' => 'date',
        ];
    }

    public function goodsReceipt(): BelongsTo
    {
        return $this->belongsTo(
            GoodsReceipt::class,
            'goods_receipt_id',
            'goods_receipt_id'
        );
    }

    public function purchaseOrderLine(): BelongsTo
    {
        return $this->belongsTo(
            PurchaseOrderLine::class,
            'purchase_order_line_id',
            'purchase_order_line_id'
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

