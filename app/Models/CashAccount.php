<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CashAccount extends Model
{
    protected $table = 'erp.cash_accounts';

    protected $primaryKey = 'cash_account_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'account_id',
        'cash_name',
        'currency_code',
        'is_active',
    ];

    protected $casts = [
        'cash_account_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'account_id' => 'integer',
        'is_active' => 'boolean',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id', 'company_id');
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'branch_id', 'branch_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'cash_account_id', 'cash_account_id');
    }

    public function pettyCashAccounts(): HasMany
{
    return $this->hasMany(
        PettyCash::class,
        'cash_account_id',
        'cash_account_id'
    );
}


public function cashMovements(): HasMany
{
    return $this->hasMany(
        CashMovement::class,
        'cash_account_id',
        'cash_account_id'
    );
}

}
