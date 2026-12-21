<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalesReturnLine extends Model
{
    protected $table = 'erp.sales_return_lines';

    protected $primaryKey = 'return_line_id';

    public $timestamps = false;

    protected $fillable = [
        'sales_return_id',
        'order_item_id',
        'quantity',
        'line_total_tx',
    ];

    protected $casts = [
        'return_line_id' => 'integer',
        'sales_return_id' => 'integer',
        'order_item_id' => 'integer',
        'quantity' => 'decimal:3',
        'line_total_tx' => 'decimal:4',
    ];

    public function salesReturn(): BelongsTo
    {
        return $this->belongsTo(
            SalesReturn::class,
            'sales_return_id',
            'sales_return_id'
        );
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(
            OrderItem::class,
            'order_item_id',
            'order_item_id'
        );
    }
}
