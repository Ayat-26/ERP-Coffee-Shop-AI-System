<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollRun extends Model
{
    protected $table = 'erp.payroll_runs';

    protected $primaryKey = 'payroll_run_id';

    public $timestamps = false;

    protected $fillable = [
        'payroll_period_id',
        'branch_id',
        'run_no',
        'status',
        'prepared_by',
        'approved_by',
    ];

    protected $casts = [
        'payroll_run_id' => 'integer',
        'payroll_period_id' => 'integer',
        'branch_id' => 'integer',
        'prepared_by' => 'integer',
        'approved_by' => 'integer',
        'created_at' => 'datetime',
    ];

    public function payrollPeriod(): BelongsTo
    {
        return $this->belongsTo(
            PayrollPeriod::class,
            'payroll_period_id',
            'payroll_period_id'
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

    public function preparer(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'prepared_by',
            'user_id'
        );
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'approved_by',
            'user_id'
        );
    }

    public function payrollSlips(): HasMany
{
    return $this->hasMany(
        PayrollSlip::class,
        'payroll_run_id',
        'payroll_run_id'
    );
}
}
