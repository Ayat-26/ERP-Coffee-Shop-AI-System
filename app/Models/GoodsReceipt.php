<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GoodsReceipt extends Model
{
    protected $table = 'erp.goods_receipts';

    protected $primaryKey = 'goods_receipt_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'purchase_order_id',
        'warehouse_id',
        'receipt_no',
        'received_at',
        'status',
        'received_by',
    ];

    protected function casts(): array
    {
        return [
            'goods_receipt_id' => 'integer',
            'purchase_order_id' => 'integer',
            'warehouse_id' => 'integer',
            'received_by' => 'integer',
            'received_at' => 'datetime',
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

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'warehouse_id',
            'warehouse_id'
        );
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'received_by',
            'user_id'
        );
    }

    public function lines(): HasMany
    {
        return $this->hasMany(
            GoodsReceiptLine::class,
            'goods_receipt_id',
            'goods_receipt_id'
        );
    }
    
}
