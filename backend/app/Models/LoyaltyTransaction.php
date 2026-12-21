<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LoyaltyTransaction extends Model
{
    protected $table = 'loyalty_transactions';

    protected $primaryKey = 'loyalty_transaction_id';

    public $timestamps = false;

    protected $fillable = [
        'customer_id',
        'points_change',
        'reason',
        'source_type',
        'source_id',
    ];

    protected function casts(): array
    {
        return [
            'customer_id' => 'integer',
            'points_change' => 'integer',
            'source_id' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(
            Customer::class,
            'customer_id',
            'customer_id'
        );
    }
}