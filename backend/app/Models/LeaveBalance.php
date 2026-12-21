<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeaveBalance extends Model
{
    protected $table = 'erp.leave_balances';

    protected $primaryKey = 'leave_balance_id';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'leave_type_id',
        'leave_year',
        'opening_days',
        'accrued_days',
        'used_days',
    ];

    protected $casts = [
        'leave_balance_id' => 'integer',
        'employee_id' => 'integer',
        'leave_type_id' => 'integer',
        'leave_year' => 'integer',
        'opening_days' => 'decimal:2',
        'accrued_days' => 'decimal:2',
        'used_days' => 'decimal:2',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
        );
    }

    public function leaveType(): BelongsTo
    {
        return $this->belongsTo(
            LeaveType::class,
            'leave_type_id',
            'leave_type_id'
        );
    }
}
