<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StockAdjustment extends Model
{
    use HasFactory;

    protected $table = 'erp.stock_adjustments';

    protected $primaryKey = 'adjustment_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'warehouse_id',
        'adjustment_no',
        'adjustment_date',
        'reason',
        'status',
        'created_by',
        'approved_by',
    ];

    protected $casts = [
        'adjustment_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'warehouse_id' => 'integer',
        'created_by' => 'integer',
        'approved_by' => 'integer',
        'adjustment_date' => 'date',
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

    
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'warehouse_id',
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

   
    public function lines(): HasMany
    {
        return $this->hasMany(
            StockAdjustmentLine::class,
            'adjustment_id',
            'adjustment_id'
        );
    }

    
}
