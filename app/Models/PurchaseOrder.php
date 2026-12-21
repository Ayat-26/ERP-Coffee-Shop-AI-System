<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseOrder extends Model
{
    protected $table = 'erp.purchase_orders';

    protected $primaryKey = 'purchase_order_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'supplier_id',
        'purchase_no',
        'order_date',
        'expected_date',
        'currency_code',
        'exchange_rate_to_base',
        'subtotal_tx',
        'tax_tx',
        'total_tx',
        'total_base',
        'status',
        'created_by',
        'approved_by',
    ];

    protected function casts(): array
    {
        return [
            'purchase_order_id' => 'integer',
            'company_id' => 'integer',
            'branch_id' => 'integer',
            'supplier_id' => 'integer',
            'created_by' => 'integer',
            'approved_by' => 'integer',

            'order_date' => 'date',
            'expected_date' => 'date',

            'exchange_rate_to_base' => 'decimal:10',
            'subtotal_tx' => 'decimal:4',
            'tax_tx' => 'decimal:4',
            'total_tx' => 'decimal:4',
            'total_base' => 'decimal:4',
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

    public function creator(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'created_by',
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

    public function lines(): HasMany
    {
        return $this->hasMany(
            PurchaseOrderLine::class,
            'purchase_order_id',
            'purchase_order_id'
        );
    }

    public function goodsReceipts(): HasMany
{
    return $this->hasMany(
        GoodsReceipt::class,
        'purchase_order_id',
        'purchase_order_id'
    );
}

public function supplierInvoices(): HasMany
{
    return $this->hasMany(
        SupplierInvoice::class,
        'purchase_order_id',
        'purchase_order_id'
    );
}
}
