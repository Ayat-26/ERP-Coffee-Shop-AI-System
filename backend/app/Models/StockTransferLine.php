<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockTransferLine extends Model
{
    use HasFactory;

    protected $table = 'erp.stock_transfer_lines';

    protected $primaryKey = 'transfer_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'transfer_id',
        'ingredient_id',
        'quantity_sent',
        'quantity_received',
    ];

    protected $casts = [
        'transfer_line_id' => 'integer',
        'transfer_id' => 'integer',
        'ingredient_id' => 'integer',
    ];

    
    public function transfer(): BelongsTo
    {
        return $this->belongsTo(
            StockTransfer::class,
            'transfer_id',
            'transfer_id'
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
