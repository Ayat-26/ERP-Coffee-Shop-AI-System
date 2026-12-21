<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeLoanRepayment extends Model
{
    protected $table = 'erp.employee_loan_repayments';

    protected $primaryKey = 'loan_repayment_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'loan_id',
        'payroll_slip_id',
        'repayment_date',
        'amount',
        'currency_code',
        'status',
    ];

    protected $casts = [
        'loan_repayment_id' => 'integer',
        'loan_id' => 'integer',
        'payroll_slip_id' => 'integer',
        'repayment_date' => 'date',
        'amount' => 'decimal:4',
    ];

    public function loan(): BelongsTo
    {
        return $this->belongsTo(
            EmployeeLoan::class,
            'loan_id',
            'loan_id'
        );
    }

    public function payrollSlip(): BelongsTo
    {
        return $this->belongsTo(
            PayrollSlip::class,
            'payroll_slip_id',
            'payroll_slip_id'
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
