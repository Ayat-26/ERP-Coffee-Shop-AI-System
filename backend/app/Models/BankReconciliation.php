<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BankReconciliation extends Model
{
    protected $table = 'bank_reconciliations';

    protected $primaryKey = 'reconciliation_id';

    public $timestamps = false;

    protected $fillable = [
        'bank_account_id',
        'statement_start',
        'statement_end',
        'statement_balance',
        'reconciled_balance',
        'status',
        'reconciled_by',
        'reconciled_at',
    ];

    protected function casts(): array
    {
        return [
            'bank_account_id' => 'integer',
            'statement_start' => 'date',
            'statement_end' => 'date',
            'statement_balance' => 'decimal:4',
            'reconciled_balance' => 'decimal:4',
            'reconciled_by' => 'integer',
            'reconciled_at' => 'datetime',
        ];
    }

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(
            BankAccount::class,
            'bank_account_id',
            'bank_account_id'
        );
    }

    public function reconciledBy(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'reconciled_by',
            'user_id'
        );
    }
}