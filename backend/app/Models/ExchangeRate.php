<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExchangeRate extends Model
{
    protected $table = 'erp.exchange_rates';

    protected $primaryKey = 'exchange_rate_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'from_currency',
        'to_currency',
        'rate',
        'rate_date',
        'rate_source',
        'created_by',
    ];

    protected $casts = [
        'exchange_rate_id' => 'integer',
        'company_id' => 'integer',
        'rate' => 'decimal:10',
        'rate_date' => 'date',
        'created_by' => 'integer',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function fromCurrency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'from_currency',
            'currency_code'
        );
    }

    public function toCurrency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'to_currency',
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
}
