<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExpensePayment extends Model
{
    protected $table = 'erp.expense_payments';

    protected $primaryKey = 'expense_payment_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'expense_id',
        'payment_date',
        'amount',
        'currency_code',
        'payment_method',
        'reference_no',
        'journal_entry_id',
    ];

    protected $casts = [
        'expense_payment_id' => 'integer',
        'expense_id' => 'integer',
        'payment_date' => 'date',
        'amount' => 'decimal:4',
        'journal_entry_id' => 'integer',
    ];

    public function expense(): BelongsTo
    {
        return $this->belongsTo(
            Expense::class,
            'expense_id',
            'expense_id'
        );
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(
            JournalEntry::class,
            'journal_entry_id',
            'journal_entry_id'
        );
    }
}
