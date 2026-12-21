<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PayrollSlipLine extends Model
{
    protected $table = 'erp.payroll_slip_lines';

    protected $primaryKey = 'payroll_slip_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'payroll_slip_id',
        'payroll_component_id',
        'quantity',
        'amount',
        'line_note',
    ];

    protected $casts = [
        'payroll_slip_line_id' => 'integer',
        'payroll_slip_id' => 'integer',
        'payroll_component_id' => 'integer',
        'quantity' => 'decimal:3',
        'amount' => 'decimal:4',
    ];

    public function payrollSlip(): BelongsTo
    {
        return $this->belongsTo(
            PayrollSlip::class,
            'payroll_slip_id',
            'payroll_slip_id'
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

    
}
