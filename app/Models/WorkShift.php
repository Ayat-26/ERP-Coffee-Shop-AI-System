<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkShift extends Model
{
    protected $table = 'erp.work_shifts';

    protected $primaryKey = 'work_shift_id';

    public $timestamps = false;

    protected $fillable = [
        'branch_id',
        'shift_name',
        'start_time',
        'end_time',
        'break_minutes',
        'is_active',
    ];

    protected $casts = [
        'work_shift_id' => 'integer',
        'branch_id' => 'integer',
        'break_minutes' => 'integer',
        'is_active' => 'boolean',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function employeeSchedules(): HasMany
    {
        return $this->hasMany(
            EmployeeSchedule::class,
            'work_shift_id',
            'work_shift_id'
        );
    }
}
