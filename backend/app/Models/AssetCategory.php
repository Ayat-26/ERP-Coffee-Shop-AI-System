<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AssetCategory extends Model
{
    protected $table = 'erp.asset_categories';

    protected $primaryKey = 'asset_category_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'category_name',
        'useful_life_months',
        'depreciation_method',
    ];

    protected $casts = [
        'asset_category_id' => 'integer',
        'company_id' => 'integer',
        'useful_life_months' => 'integer',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function fixedAssets(): HasMany
    {
        return $this->hasMany(
            FixedAsset::class,
            'asset_category_id',
            'asset_category_id'
        );
    }
}