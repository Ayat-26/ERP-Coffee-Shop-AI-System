<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeePayrollComponent extends Model
{
    protected $table = 'erp.employee_payroll_components';

    protected $primaryKey = 'employee_component_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'payroll_component_id',
        'amount',
        'currency_code',
        'effective_from',
        'effective_to',
    ];

    protected $casts = [
        'employee_component_id' => 'integer',
        'employee_id' => 'integer',
        'payroll_component_id' => 'integer',
        'amount' => 'decimal:4',
        'effective_from' => 'date',
        'effective_to' => 'date',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
        );
    }

    public function payrollComponent(): BelongsTo
    {
        return $this->belongsTo(
            PayrollComponent::class,
            'payroll_component_id',
            'payroll_component_id'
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
