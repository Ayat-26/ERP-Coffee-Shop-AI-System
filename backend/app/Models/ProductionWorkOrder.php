<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductionWorkOrder extends Model
{
    protected $table = 'erp.production_work_orders';

    protected $primaryKey = 'work_order_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

protected $fillable = [
    'company_id',
    'branch_id',
    'work_order_no',
    'recipe_id',
    'planned_quantity',
    'actual_quantity',
    'source_warehouse_id',
    'output_warehouse_id',
    'status',
    'planned_start',
    'completed_at',
    'created_by',
    'approved_by',
];

    protected $casts = [
        'work_order_id'      => 'integer',
        'branch_id'          => 'integer',
        'recipe_id'          => 'integer',
        'company_id' => 'integer',
        'planned_quantity'   => 'decimal:4',
        'actual_quantity'    => 'decimal:4',
        'source_warehouse_id'=> 'integer',
        'output_warehouse_id'=> 'integer',
        'planned_start'      => 'datetime',
        'completed_at'       => 'datetime',
        'created_by'         => 'integer',
        'approved_by'        => 'integer',
    ];



    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function recipe(): BelongsTo
    {
        return $this->belongsTo(
            Recipe::class,
            'recipe_id',
            'recipe_id'
        );
    }

    public function sourceWarehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'source_warehouse_id',
            'warehouse_id'
        );
    }

    public function outputWarehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'output_warehouse_id',
            'warehouse_id'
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

    public function consumptions(): HasMany
    {
        return $this->hasMany(
            ProductionConsumption::class,
            'work_order_id',
            'work_order_id'
        );
    }

    public function outputs(): HasMany
    {
        return $this->hasMany(
            ProductionOutput::class,
            'work_order_id',
            'work_order_id'
        );
    }

    public function wastages(): HasMany
{
    return $this->hasMany(
        ProductionWastage::class,
        'work_order_id',
        'work_order_id'
    );
}

public function company(): BelongsTo
{
    return $this->belongsTo(Company::class, 'company_id', 'company_id');
}
}
