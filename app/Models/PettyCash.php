<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PettyCash extends Model
{
    protected $table = 'erp.petty_cash';

    protected $primaryKey = 'petty_cash_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'cash_account_id',
        'custodian_employee_id',
        'float_amount',
        'current_balance',
        'currency_code',
        'is_active',
    ];

    protected $casts = [
        'petty_cash_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'cash_account_id' => 'integer',
        'custodian_employee_id' => 'integer',

        'float_amount' => 'decimal:4',
        'current_balance' => 'decimal:4',

        'is_active' => 'boolean',
    ];

    /**
     * الشركة المالكة للعهدة.
     */
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    /**
     * الفرع المرتبط بالعهدة.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    /**
     * الحساب النقدي المرتبط بالعهدة.
     */
    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(
            CashAccount::class,
            'cash_account_id',
            'cash_account_id'
        );
    }

    /**
     * الموظف المسؤول عن العهدة.
     */
    public function custodianEmployee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'custodian_employee_id',
            'employee_id'
        );
    }

    /**
     * العملة المستخدمة في العهدة.
     */
    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }
}
