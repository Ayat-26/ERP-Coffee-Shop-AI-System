<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FiscalYear extends Model
{
    protected $table = 'erp.fiscal_years';

    protected $primaryKey = 'fiscal_year_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'year_name',
        'start_date',
        'end_date',
        'status',
    ];

    protected $casts = [
        'fiscal_year_id' => 'integer',
        'company_id' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function accountingPeriods(): HasMany
    {
        return $this->hasMany(
            AccountingPeriod::class,
            'fiscal_year_id',
            'fiscal_year_id'
        );
    }
}
