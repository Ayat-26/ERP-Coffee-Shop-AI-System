<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Currency extends Model
{
    protected $table = 'erp.currencies';

    protected $primaryKey = 'currency_code';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'currency_code',
        'currency_name',
        'symbol',
        'decimal_places',
        'is_active',
    ];

    protected $casts = [
        'decimal_places' => 'integer',
        'is_active' => 'boolean',
    ];

    public function journalEntries(): HasMany
    {
        return $this->hasMany(
            JournalEntry::class,
            'currency_code',
            'currency_code'
        );
    }

    public function journalEntryLines(): HasMany
    {
        return $this->hasMany(
            JournalEntryLine::class,
            'currency_code',
            'currency_code'
        );
    }

    public function exchangeRates(): HasMany
    {
        return $this->hasMany(
            ExchangeRate::class,
            'currency_code',
            'currency_code'
        );
    }

    public function supplierPayments(): HasMany
{
    return $this->hasMany(
        SupplierPayment::class,
        'currency_code',
        'currency_code'
    );
}

public function supplierInvoices(): HasMany
{
    return $this->hasMany(
        SupplierInvoice::class,
        'currency_code',
        'currency_code'
    );
}

public function supplierContracts(): HasMany
{
    return $this->hasMany(
        SupplierContract::class,
        'currency_code',
        'currency_code'
    );
}

public function pettyCashAccounts(): HasMany
{
    return $this->hasMany(
        PettyCash::class,
        'currency_code',
        'currency_code'
    );
}

public function payrollSlips(): HasMany
{
    return $this->hasMany(
        PayrollSlip::class,
        'currency_code',
        'currency_code'
    );
}

public function payrollPayments(): HasMany
{
    return $this->hasMany(
        PayrollPayment::class,
        'currency_code',
        'currency_code'
    );
}
public function customerReceipts(): HasMany
{
    return $this->hasMany(
        CustomerReceipt::class,
        'currency_code',
        'currency_code'
    );
}
}
