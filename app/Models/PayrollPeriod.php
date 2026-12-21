<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollPeriod extends Model
{
    protected $table = 'erp.payroll_periods';

    protected $primaryKey = 'payroll_period_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'period_name',
        'start_date',
        'end_date',
        'payment_date',
        'status',
    ];

    protected $casts = [
        'payroll_period_id' => 'integer',
        'company_id' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
        'payment_date' => 'date',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function payrollRuns(): HasMany
    {
        return $this->hasMany(
            PayrollRun::class,
            'payroll_period_id',
            'payroll_period_id'
        );
    }
}
