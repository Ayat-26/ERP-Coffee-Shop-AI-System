<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AccountingPeriod extends Model
{
    protected $table = 'erp.accounting_periods';

    protected $primaryKey = 'period_id';

    public $timestamps = false;

    protected $fillable = [
        'fiscal_year_id',
        'period_name',
        'start_date',
        'end_date',
        'status',
    ];

    protected $casts = [
        'period_id' => 'integer',
        'fiscal_year_id' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public function fiscalYear(): BelongsTo
    {
        return $this->belongsTo(
            FiscalYear::class,
            'fiscal_year_id',
            'fiscal_year_id'
        );
    }

    public function journalEntries(): HasMany
    {
        return $this->hasMany(
            JournalEntry::class,
            'period_id',
            'period_id'
        );
    }
}
