<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;


class Warehouse extends Model
{
    use HasFactory;

    protected $table = 'erp.warehouses';

    protected $primaryKey = 'warehouse_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'warehouse_code',
        'warehouse_name',
        'warehouse_type',
        'is_active',
    ];

    protected $casts = [
        'warehouse_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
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

   
    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

  
    public function inventoryBalances(): HasMany
    {
        return $this->hasMany(
            InventoryBalance::class,
            'warehouse_id',
            'warehouse_id'
        );
    }


public function outgoingTransfers(): HasMany
{
    return $this->hasMany(
        StockTransfer::class,
        'from_warehouse_id',
        'warehouse_id'
    );
}


public function incomingTransfers(): HasMany
{
    return $this->hasMany(
        StockTransfer::class,
        'to_warehouse_id',
        'warehouse_id'
    );
}
public function goodsReceipts(): HasMany
{
    return $this->hasMany(
        GoodsReceipt::class,
        'warehouse_id',
        'warehouse_id'
    );
}

public function storageLocations(): HasMany
{
    return $this->hasMany(
        StorageLocation::class,
        'warehouse_id',
        'warehouse_id'
    );
}

}
