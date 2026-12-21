<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Expense extends Model
{
    protected $table = 'erp.expenses';

    protected $primaryKey = 'expense_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'expense_category_id',
        'cost_center_id',
        'expense_no',
        'expense_date',
        'description',
        'currency_code',
        'exchange_rate_to_base',
        'amount_tx',
        'amount_base',
        'status',
        'requested_by',
        'approved_by',
        'journal_entry_id',
        'receipt_url',
    ];

    protected $casts = [
        'expense_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'expense_category_id' => 'integer',
        'cost_center_id' => 'integer',
        'expense_date' => 'date',
        'exchange_rate_to_base' => 'decimal:10',
        'amount_tx' => 'decimal:4',
        'amount_base' => 'decimal:4',
        'requested_by' => 'integer',
        'approved_by' => 'integer',
        'journal_entry_id' => 'integer',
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

    public function category(): BelongsTo
    {
        return $this->belongsTo(
            ExpenseCategory::class,
            'expense_category_id',
            'expense_category_id'
        );
    }

    public function costCenter(): BelongsTo
    {
        return $this->belongsTo(
            CostCenter::class,
            'cost_center_id',
            'cost_center_id'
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

    public function requester(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'requested_by',
            'user_id'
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

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(
            JournalEntry::class,
            'journal_entry_id',
            'journal_entry_id'
        );
    }

    public function payments(): HasMany
    {
        return $this->hasMany(
            ExpensePayment::class,
            'expense_id',
            'expense_id'
        );
    }
}
