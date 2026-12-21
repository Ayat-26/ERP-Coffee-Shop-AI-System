<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Refund extends Model
{
    protected $table = 'erp.refunds';

    protected $primaryKey = 'refund_id';

    public $timestamps = false;

    protected $fillable = [
        'payment_id',
        'refund_no',
        'amount_tx',
        'amount_base',
        'reason',
        'status',
        'requested_by',
        'approved_by',
        'refunded_at',
    ];

    protected $casts = [
        'refund_id' => 'integer',
        'payment_id' => 'integer',
        'requested_by' => 'integer',
        'approved_by' => 'integer',

        'amount_tx' => 'decimal:4',
        'amount_base' => 'decimal:4',

        'refunded_at' => 'datetime',
    ];

    public function payment(): BelongsTo
    {
        return $this->belongsTo(
            Payment::class,
            'payment_id',
            'payment_id'
        );
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'requested_by',
            'user_id'
        );
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'approved_by',
            'user_id'
        );
    }
}
