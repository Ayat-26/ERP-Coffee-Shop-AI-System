<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EmployeeLoan extends Model
{
    protected $table = 'erp.employee_loans';

    protected $primaryKey = 'loan_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'loan_date',
        'principal',
        'currency_code',
        'installment_amount',
        'status',
        'approved_by',
    ];

    protected $casts = [
        'loan_id' => 'integer',
        'employee_id' => 'integer',
        'approved_by' => 'integer',
        'loan_date' => 'date',
        'principal' => 'decimal:4',
        'installment_amount' => 'decimal:4',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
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

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }

    public function repayments(): HasMany
    {
        return $this->hasMany(
            EmployeeLoanRepayment::class,
            'loan_id',
            'loan_id'
        );
    }
}
