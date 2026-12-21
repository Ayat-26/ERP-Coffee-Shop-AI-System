<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LeaveType extends Model
{
    protected $table = 'erp.leave_types';

    protected $primaryKey = 'leave_type_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'leave_name',
        'annual_allowance_days',
        'is_paid',
    ];

    protected $casts = [
        'leave_type_id' => 'integer',
        'company_id' => 'integer',
        'annual_allowance_days' => 'decimal:2',
        'is_paid' => 'boolean',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function leaveBalances(): HasMany
    {
        return $this->hasMany(
            LeaveBalance::class,
            'leave_type_id',
            'leave_type_id'
        );
    }
}
