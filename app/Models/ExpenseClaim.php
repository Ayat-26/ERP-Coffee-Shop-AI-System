<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExpenseClaim extends Model
{
    protected $table = 'erp.expense_claims';

    protected $primaryKey = 'claim_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'employee_id',
        'claim_no',
        'claim_date',
        'description',
        'total_amount',
        'currency_code',
        'status',
        'approved_by',
        'paid_at',
    ];

    protected $casts = [
        'claim_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'employee_id' => 'integer',
        'claim_date' => 'date',
        'total_amount' => 'decimal:4',
        'approved_by' => 'integer',
        'paid_at' => 'date',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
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

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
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

    public function approver(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'approved_by',
            'user_id'
        );
    }

    public function lines(): HasMany
    {
        return $this->hasMany(
            ExpenseClaimLine::class,
            'claim_id',
            'claim_id'
        );
    }
}
