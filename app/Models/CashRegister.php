<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CashRegister extends Model
{
    protected $table = 'cash_registers';

    protected $primaryKey = 'cash_register_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'cash_account_id',
        'register_code',
        'register_name',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'company_id' => 'integer',
            'branch_id' => 'integer',
            'cash_account_id' => 'integer',
            'is_active' => 'boolean',
        ];
    }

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

    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(
            CashAccount::class,
            'cash_account_id',
            'cash_account_id'
        );
    }
}