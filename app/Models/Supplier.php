<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
    use HasFactory;

    protected $table = 'erp.suppliers';

    protected $primaryKey = 'supplier_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'supplier_code',
        'supplier_name',
        'phone',
        'email',
        'address',
        'tax_no',
        'default_currency',
        'payment_terms_days',
        'is_active',
    ];

    protected $casts = [
        'supplier_id' => 'integer',
        'company_id' => 'integer',
        'payment_terms_days' => 'integer',
        'is_active' => 'boolean',
    ];

  
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

   
    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'default_currency',
            'currency_code'
        );
    }

   
    public function inventoryLots(): HasMany
    {
        return $this->hasMany(
            InventoryLot::class,
            'supplier_id',
            'supplier_id'
        );
    }

    public function purchaseOrders(): HasMany
{
    return $this->hasMany(
        PurchaseOrder::class,
        'supplier_id',
        'supplier_id'
    );
}

public function purchaseReturns(): HasMany
{
    return $this->hasMany(
        PurchaseReturn::class,
        'supplier_id',
        'supplier_id'
    );
}

public function supplierProducts(): HasMany
{
    return $this->hasMany(
        SupplierProduct::class,
        'supplier_id',
        'supplier_id'
    );
}

public function supplierPayments(): HasMany
{
    return $this->hasMany(
        SupplierPayment::class,
        'supplier_id',
        'supplier_id'
    );
}
public function supplierInvoices(): HasMany
{
    return $this->hasMany(
        SupplierInvoice::class,
        'supplier_id',
        'supplier_id'
    );
}

public function supplierContracts(): HasMany
{
    return $this->hasMany(
        SupplierContract::class,
        'supplier_id',
        'supplier_id'
    );
}
}
