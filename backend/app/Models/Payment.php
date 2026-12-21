<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Payment extends Model
{
    protected $table = 'erp.payments';

    protected $primaryKey = 'payment_id';

    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'shift_id',
        'cash_account_id',
        'bank_account_id',
        'payment_method',
        'currency_code',
        'exchange_rate_to_base',
        'amount_tx',
        'amount_base',
        'transaction_reference',
        'status',
        'received_by',
        'paid_at',
    ];

    protected $casts = [
        'payment_id' => 'integer',
        'order_id' => 'integer',
        'shift_id' => 'integer',
        'cash_account_id' => 'integer',
        'bank_account_id' => 'integer',
        'received_by' => 'integer',

        'exchange_rate_to_base' => 'decimal:10',
        'amount_tx' => 'decimal:4',
        'amount_base' => 'decimal:4',

        'paid_at' => 'datetime',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }

    public function shift(): BelongsTo
    {
        return $this->belongsTo(Shift::class, 'shift_id', 'shift_id');
    }

    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'cash_account_id', 'cash_account_id');
    }

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(BankAccount::class, 'bank_account_id', 'bank_account_id');
    }

    public function receiver(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'received_by', 'employee_id');
    }

    public function refunds(): HasMany
{
    return $this->hasMany(Refund::class, 'payment_id', 'payment_id');
}
}
