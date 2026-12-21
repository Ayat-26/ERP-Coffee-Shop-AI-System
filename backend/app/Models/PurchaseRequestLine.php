<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PurchaseRequestLine extends Model
{
    protected $table = 'erp.purchase_request_lines';

    protected $primaryKey = 'request_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'purchase_request_id',
        'ingredient_id',
        'quantity',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'request_line_id' => 'integer',
            'purchase_request_id' => 'integer',
            'ingredient_id' => 'integer',
            'quantity' => 'decimal:4',
        ];
    }

    public function purchaseRequest(): BelongsTo
    {
        return $this->belongsTo(
            PurchaseRequest::class,
            'purchase_request_id',
            'purchase_request_id'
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
