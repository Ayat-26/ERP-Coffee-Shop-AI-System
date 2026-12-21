<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StockTransfer extends Model
{
    use HasFactory;

    protected $table = 'erp.stock_transfers';

    protected $primaryKey = 'transfer_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'transfer_no',
        'company_id',
        'from_warehouse_id',
        'to_warehouse_id',
        'status',
        'requested_by',
        'approved_by',
        'shipped_at',
        'received_at',
    ];

    protected $casts = [
        'transfer_id' => 'integer',
        'company_id' => 'integer',
        'from_warehouse_id' => 'integer',
        'to_warehouse_id' => 'integer',
        'requested_by' => 'integer',
        'approved_by' => 'integer',
        'shipped_at' => 'datetime',
        'received_at' => 'datetime',
    ];

  
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    
    public function fromWarehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'from_warehouse_id',
            'warehouse_id'
        );
    }

  
    public function toWarehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'to_warehouse_id',
            'warehouse_id'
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

   
    public function lines(): HasMany
    {
        return $this->hasMany(
            StockTransferLine::class,
            'transfer_id',
            'transfer_id'
        );
    }
}
