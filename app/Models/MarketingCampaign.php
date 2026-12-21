<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketingCampaign extends Model
{
    protected $table = 'marketing_campaigns';

    protected $primaryKey = 'campaign_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'campaign_name',
        'channel',
        'start_at',
        'end_at',
        'budget_amount',
        'currency_code',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'company_id' => 'integer',
            'budget_amount' => 'decimal:4',
            'start_at' => 'datetime',
            'end_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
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
}