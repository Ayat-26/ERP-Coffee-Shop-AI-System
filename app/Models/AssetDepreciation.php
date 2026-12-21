<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssetDepreciation extends Model
{
    protected $table = 'erp.asset_depreciations';

    protected $primaryKey = 'depreciation_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'asset_id',
        'period_id',
        'depreciation_date',
        'amount',
        'journal_entry_id',
    ];

    protected $casts = [
        'depreciation_id' => 'integer',
        'asset_id' => 'integer',
        'period_id' => 'integer',
        'depreciation_date' => 'date',
        'amount' => 'decimal:4',
        'journal_entry_id' => 'integer',
    ];

    public function asset(): BelongsTo
    {
        return $this->belongsTo(
            FixedAsset::class,
            'asset_id',
            'asset_id'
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

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(
            JournalEntry::class,
            'journal_entry_id',
            'journal_entry_id'
        );
    }
}
