<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseReturn extends Model
{
    protected $table = 'erp.purchase_returns';

    protected $primaryKey = 'purchase_return_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'supplier_id',
        'purchase_order_id',
        'return_no',
        'return_date',
        'reason',
        'total_tx',
        'status',
        'created_by',
        'approved_by',
    ];

    protected function casts(): array
    {
        return [
            'purchase_return_id' => 'integer',
            'company_id' => 'integer',
            'branch_id' => 'integer',
            'supplier_id' => 'integer',
            'purchase_order_id' => 'integer',
            'created_by' => 'integer',
            'approved_by' => 'integer',

            'return_date' => 'date',
            'total_tx' => 'decimal:4',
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

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(
            PurchaseOrder::class,
            'purchase_order_id',
            'purchase_order_id'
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
            PurchaseReturnLine::class,
            'purchase_return_id',
            'purchase_return_id'
        );
    }
}
