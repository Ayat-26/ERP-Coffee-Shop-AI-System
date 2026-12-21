<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FixedAsset extends Model
{
    protected $table = 'erp.fixed_assets';

    protected $primaryKey = 'asset_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'asset_category_id',
        'asset_code',
        'asset_name',
        'purchase_date',
        'purchase_cost',
        'residual_value',
        'currency_code',
        'useful_life_months',
        'status',
        'asset_account_id',
        'accumulated_depreciation_account_id',
        'depreciation_expense_account_id',
    ];

    protected $casts = [
        'asset_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'asset_category_id' => 'integer',
        'purchase_date' => 'date',
        'purchase_cost' => 'decimal:4',
        'residual_value' => 'decimal:4',
        'useful_life_months' => 'integer',
        'asset_account_id' => 'integer',
        'accumulated_depreciation_account_id' => 'integer',
        'depreciation_expense_account_id' => 'integer',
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

    public function category(): BelongsTo
    {
        return $this->belongsTo(
            AssetCategory::class,
            'asset_category_id',
            'asset_category_id'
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

    public function assetAccount(): BelongsTo
    {
        return $this->belongsTo(
            ChartOfAccount::class,
            'asset_account_id',
            'account_id'
        );
    }

    public function accumulatedDepreciationAccount(): BelongsTo
    {
        return $this->belongsTo(
            ChartOfAccount::class,
            'accumulated_depreciation_account_id',
            'account_id'
        );
    }

    public function depreciationExpenseAccount(): BelongsTo
    {
        return $this->belongsTo(
            ChartOfAccount::class,
            'depreciation_expense_account_id',
            'account_id'
        );
    }

    public function depreciations(): HasMany
    {
        return $this->hasMany(
            AssetDepreciation::class,
            'asset_id',
            'asset_id'
        );
    }

    public function maintenanceRequests(): HasMany
    {
        return $this->hasMany(
            MaintenanceRequest::class,
            'asset_id',
            'asset_id'
        );
    }
}

