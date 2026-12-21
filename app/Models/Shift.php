<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Shift extends Model
{
    protected $table = 'erp.shifts';

    protected $primaryKey = 'shift_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'employee_id',
        'opened_by',
        'closed_by',
        'opened_at',
        'closed_at',
        'opening_cash',
        'closing_cash',
        'currency_code',
        'status',
    ];

    protected $casts = [
        'shift_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'employee_id' => 'integer',
        'opened_by' => 'integer',
        'closed_by' => 'integer',

        'opened_at' => 'datetime',
        'closed_at' => 'datetime',

        'opening_cash' => 'decimal:4',
        'closing_cash' => 'decimal:4',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id', 'company_id');
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'branch_id', 'branch_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id', 'employee_id');
    }

    public function opener(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opened_by', 'user_id');
    }

    public function closer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by', 'user_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'shift_id', 'shift_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'shift_id', 'shift_id');
    }

    public function posSessions(): HasMany
    {
        return $this->hasMany(PosSession::class, 'shift_id', 'shift_id');
    }



public function cashMovements(): HasMany
{
    return $this->hasMany(
        CashMovement::class,
        'shift_id',
        'shift_id'
    );
}

}
