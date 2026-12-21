<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CustomerReceipt extends Model
{
    protected $table = 'erp.customer_receipts';

    protected $primaryKey = 'customer_receipt_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'customer_id',
        'branch_id',
        'receipt_no',
        'receipt_date',
        'currency_code',
        'exchange_rate_to_base',
        'amount_tx',
        'amount_base',
        'payment_method',
        'status',
        'journal_entry_id',
    ];

    protected $casts = [
        'customer_id' => 'integer',
        'branch_id' => 'integer',
        'receipt_date' => 'date',
        'exchange_rate_to_base' => 'decimal:10',
        'amount_tx' => 'decimal:4',
        'amount_base' => 'decimal:4',
        'journal_entry_id' => 'integer',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(
            Customer::class,
            'customer_id',
            'customer_id'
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

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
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

    public function allocations(): HasMany
    {
        return $this->hasMany(
            CustomerReceiptAllocation::class,
            'customer_receipt_id',
            'customer_receipt_id'
        );
    }
}