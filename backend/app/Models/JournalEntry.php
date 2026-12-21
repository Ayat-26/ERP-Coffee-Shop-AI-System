<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JournalEntry extends Model
{
    protected $table = 'erp.journal_entries';

    protected $primaryKey = 'journal_entry_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'period_id',
        'entry_no',
        'entry_date',
        'description',
        'source_module',
        'source_type',
        'source_id',
        'currency_code',
        'exchange_rate',
        'status',
        'created_by',
        'posted_by',
        'posted_at',
        'reversal_of_entry_id',
    ];

    protected $casts = [
        'journal_entry_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'period_id' => 'integer',
        'source_id' => 'integer',
        'created_by' => 'integer',
        'posted_by' => 'integer',
        'reversal_of_entry_id' => 'integer',

        'entry_date' => 'date',
        'exchange_rate' => 'decimal:10',
        'posted_at' => 'datetime',
        'created_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(
            AccountingPeriod::class,
            'period_id',
            'period_id'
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

    public function creator(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'created_by',
            'user_id'
        );
    }

    public function poster(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'posted_by',
            'user_id'
        );
    }

    public function reversalOf(): BelongsTo
    {
        return $this->belongsTo(
            self::class,
            'reversal_of_entry_id',
            'journal_entry_id'
        );
    }

    public function reversals(): HasMany
    {
        return $this->hasMany(
            self::class,
            'reversal_of_entry_id',
            'journal_entry_id'
        );
    }

    public function lines(): HasMany
    {
        return $this->hasMany(
            JournalEntryLine::class,
            'journal_entry_id',
            'journal_entry_id'
        );
    }

    public function payrollPayments(): HasMany
{
    return $this->hasMany(
        PayrollPayment::class,
        'journal_entry_id',
        'journal_entry_id'
    );
}

public function customerReceipts(): HasMany
{
    return $this->hasMany(
        CustomerReceipt::class,
        'journal_entry_id',
        'journal_entry_id'
    );
}
}
