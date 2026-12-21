<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Budget extends Model
{
    protected $table = 'budgets';

    protected $primaryKey = 'budget_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'fiscal_year_id',
        'branch_id',
        'cost_center_id',
        'account_id',
        'period_start',
        'period_end',
        'currency_code',
        'budget_amount',
    ];

    protected function casts(): array
    {
        return [
            'company_id' => 'integer',
            'fiscal_year_id' => 'integer',
            'branch_id' => 'integer',
            'cost_center_id' => 'integer',
            'account_id' => 'integer',
            'period_start' => 'date',
            'period_end' => 'date',
            'budget_amount' => 'decimal:4',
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

    public function fiscalYear(): BelongsTo
    {
        return $this->belongsTo(
            FiscalYear::class,
            'fiscal_year_id',
            'fiscal_year_id'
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

    public function costCenter(): BelongsTo
    {
        return $this->belongsTo(
            CostCenter::class,
            'cost_center_id',
            'cost_center_id'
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

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }
}