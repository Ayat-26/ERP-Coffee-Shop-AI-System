<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AttendanceRecord extends Model
{
    protected $table = 'erp.attendance_records';

    protected $primaryKey = 'attendance_id';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'branch_id',
        'schedule_id',
        'check_in',
        'check_out',
        'source',
        'status',
        'approved_by',
        'notes',
    ];

    protected $casts = [
        'attendance_id' => 'integer',
        'employee_id' => 'integer',
        'branch_id' => 'integer',
        'schedule_id' => 'integer',
        'approved_by' => 'integer',
        'check_in' => 'datetime',
        'check_out' => 'datetime',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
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

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(
            EmployeeSchedule::class,
            'schedule_id',
            'schedule_id'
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
}
