<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollComponent extends Model
{
    protected $table = 'erp.payroll_components';

    protected $primaryKey = 'payroll_component_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'component_name',
        'component_type',
        'taxable',
        'is_active',
    ];

    protected $casts = [
        'payroll_component_id' => 'integer',
        'company_id' => 'integer',
        'taxable' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function slipLines(): HasMany
    {
        return $this->hasMany(
            PayrollSlipLine::class,
            'payroll_component_id',
            'payroll_component_id'
        );
    }

    public function employeePayrollComponents(): HasMany
    {
        return $this->hasMany(
            EmployeePayrollComponent::class,
            'payroll_component_id',
            'payroll_component_id'
        );
    }

    public function employeeAssignments(): HasMany
{
    return $this->hasMany(
        EmployeePayrollComponent::class,
        'payroll_component_id',
        'payroll_component_id'
    );
}
}
