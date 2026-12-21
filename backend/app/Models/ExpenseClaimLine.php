<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExpenseClaimLine extends Model
{
    protected $table = 'erp.expense_claim_lines';

    protected $primaryKey = 'claim_line_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'claim_id',
        'expense_category_id',
        'description',
        'amount',
        'receipt_url',
    ];

    protected $casts = [
        'claim_line_id' => 'integer',
        'claim_id' => 'integer',
        'expense_category_id' => 'integer',
        'amount' => 'decimal:4',
    ];

    public function claim(): BelongsTo
    {
        return $this->belongsTo(
            ExpenseClaim::class,
            'claim_id',
            'claim_id'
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
}
