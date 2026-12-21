<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EmployeeSchedule extends Model
{
    protected $table = 'erp.employee_schedules';

    protected $primaryKey = 'schedule_id';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'work_shift_id',
        'work_date',
        'status',
    ];

    protected $casts = [
        'schedule_id' => 'integer',
        'employee_id' => 'integer',
        'work_shift_id' => 'integer',
        'work_date' => 'date',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
        );
    }

    public function workShift(): BelongsTo
    {
        return $this->belongsTo(
            WorkShift::class,
            'work_shift_id',
            'work_shift_id'
        );
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(
            AttendanceRecord::class,
            'schedule_id',
            'schedule_id'
        );
    }
}
