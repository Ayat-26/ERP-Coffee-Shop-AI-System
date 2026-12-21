<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PayrollPayment extends Model
{
    protected $table = 'erp.payroll_payments';

    protected $primaryKey = 'payroll_payment_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'payroll_slip_id',
        'payment_date',
        'currency_code',
        'exchange_rate_to_base',
        'amount_tx',
        'amount_base',
        'payment_method',
        'reference_no',
        'journal_entry_id',
        'status',
    ];

    protected $casts = [
        'payroll_payment_id' => 'integer',
        'payroll_slip_id' => 'integer',
        'journal_entry_id' => 'integer',

        'payment_date' => 'date',

        'exchange_rate_to_base' => 'decimal:10',
        'amount_tx' => 'decimal:4',
        'amount_base' => 'decimal:4',
    ];

    public function payrollSlip(): BelongsTo
    {
        return $this->belongsTo(
            PayrollSlip::class,
            'payroll_slip_id',
            'payroll_slip_id'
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
}
