<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollSlip extends Model
{
    protected $table = 'erp.payroll_slips';

    protected $primaryKey = 'payroll_slip_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'payroll_run_id',
        'employee_id',
        'currency_code',
        'basic_salary',
        'gross_earnings',
        'total_deductions',
        'net_salary',
        'status',
    ];

    protected $casts = [
        'payroll_slip_id' => 'integer',
        'payroll_run_id' => 'integer',
        'employee_id' => 'integer',

        'basic_salary' => 'decimal:4',
        'gross_earnings' => 'decimal:4',
        'total_deductions' => 'decimal:4',
        'net_salary' => 'decimal:4',
    ];

    /**
     * مسير الرواتب الذي ينتمي إليه السند.
     */
    public function payrollRun(): BelongsTo
    {
        return $this->belongsTo(
            PayrollRun::class,
            'payroll_run_id',
            'payroll_run_id'
        );
    }

    /**
     * الموظف صاحب سند الراتب.
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
        );
    }

    /**
     * عملة سند الراتب.
     */
    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }

    /**
     * تفاصيل بنود سند الراتب.
     */
    public function lines(): HasMany
    {
        return $this->hasMany(
            PayrollSlipLine::class,
            'payroll_slip_id',
            'payroll_slip_id'
        );
    }

    /**
     * دفعات سند الراتب.
     */
    public function payrollPayments(): HasMany
    {
        return $this->hasMany(
            PayrollPayment::class,
            'payroll_slip_id',
            'payroll_slip_id'
        );
    }

    /**
     * تسديدات قروض الموظف المرتبطة بسند الراتب.
     */
    public function employeeLoanRepayments(): HasMany
    {
        return $this->hasMany(
            EmployeeLoanRepayment::class,
            'payroll_slip_id',
            'payroll_slip_id'
        );
    }

    public function loanRepayments(): HasMany
{
    return $this->hasMany(
        EmployeeLoanRepayment::class,
        'payroll_slip_id',
        'payroll_slip_id'
    );
}
}
