<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BankAccount extends Model
{
    protected $table = 'erp.bank_accounts';

    protected $primaryKey = 'bank_account_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'account_id',
        'bank_name',
        'account_name',
        'account_number_masked',
        'currency_code',
        'is_active',
    ];

    protected $casts = [
        'bank_account_id' => 'integer',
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
        return $this->hasMany(Payment::class, 'bank_account_id', 'bank_account_id');
    }
}
