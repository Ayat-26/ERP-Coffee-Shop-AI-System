<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JournalEntryLine extends Model
{
    protected $table = 'erp.journal_entry_lines';

    protected $primaryKey = 'journal_line_id';

    public $timestamps = false;

    protected $fillable = [
        'journal_entry_id',
        'line_no',
        'account_id',
        'branch_id',
        'cost_center_id',
        'description',
        'debit_tx',
        'credit_tx',
        'debit_base',
        'credit_base',
        'currency_code',
        'exchange_rate',
    ];

    protected $casts = [
        'journal_line_id' => 'integer',
        'journal_entry_id' => 'integer',
        'line_no' => 'integer',
        'account_id' => 'integer',
        'branch_id' => 'integer',
        'cost_center_id' => 'integer',

        'debit_tx' => 'decimal:4',
        'credit_tx' => 'decimal:4',
        'debit_base' => 'decimal:4',
        'credit_base' => 'decimal:4',
        'exchange_rate' => 'decimal:10',
    ];

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(
            JournalEntry::class,
            'journal_entry_id',
            'journal_entry_id'
        );
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(
            ChartOfAccount::class,
            'account_id',
            'account_id'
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

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }

    public function costCenter(): BelongsTo
{
    return $this->belongsTo(
        CostCenter::class,
        'cost_center_id',
        'cost_center_id'
    );
}
}
