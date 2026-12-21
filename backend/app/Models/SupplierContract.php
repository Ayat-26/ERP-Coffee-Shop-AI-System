<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SupplierContract extends Model
{
    protected $table = 'erp.supplier_contracts';

    protected $primaryKey = 'contract_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'supplier_id',
        'contract_no',
        'contract_title',
        'start_date',
        'end_date',
        'contract_value',
        'currency_code',
        'terms',
        'status',
    ];

    protected $casts = [
        'contract_id' => 'integer',
        'company_id' => 'integer',
        'supplier_id' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
        'contract_value' => 'decimal:4',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(
            Supplier::class,
            'supplier_id',
            'supplier_id'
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
}
