<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExpenseCategory extends Model
{
    protected $table = 'erp.expense_categories';

    protected $primaryKey = 'expense_category_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'category_name',
        'default_account_id',
    ];

    protected $casts = [
        'expense_category_id' => 'integer',
        'company_id' => 'integer',
        'default_account_id' => 'integer',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function defaultAccount(): BelongsTo
    {
        return $this->belongsTo(
            ChartOfAccount::class,
            'default_account_id',
            'account_id'
        );
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(
            Expense::class,
            'expense_category_id',
            'expense_category_id'
        );
    }

    public function claimLines(): HasMany
    {
        return $this->hasMany(
            ExpenseClaimLine::class,
            'expense_category_id',
            'expense_category_id'
        );
    }
}
