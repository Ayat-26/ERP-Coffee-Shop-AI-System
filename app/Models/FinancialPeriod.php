<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FinancialPeriod extends Model
{
    protected $table = 'financial_periods';

    protected $primaryKey = 'financial_period_id';

    public $timestamps = false;

    protected $fillable = [
        'financial_year_id',
        'period_no',
        'period_name',
        'start_date',
        'end_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'financial_year_id' => 'integer',
            'period_no' => 'integer',
            'start_date' => 'date',
            'end_date' => 'date',
        ];
    }

    public function financialYear(): BelongsTo
    {
        return $this->belongsTo(
            FinancialYear::class,
            'financial_year_id',
            'financial_year_id'
        );
    }
}
