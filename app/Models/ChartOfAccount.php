<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ChartOfAccount extends Model
{
    protected $table = 'erp.chart_of_accounts';

    protected $primaryKey = 'account_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'parent_account_id',
        'account_code',
        'account_name',
        'account_type',
        'normal_balance',
        'is_control_account',
        'allow_manual_posting',
        'is_active',
    ];

    protected $casts = [
        'account_id' => 'integer',
        'company_id' => 'integer',
        'parent_account_id' => 'integer',
        'is_control_account' => 'boolean',
        'allow_manual_posting' => 'boolean',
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

    public function parent(): BelongsTo
    {
        return $this->belongsTo(
            self::class,
            'parent_account_id',
            'account_id'
        );
    }

    public function children(): HasMany
    {
        return $this->hasMany(
            self::class,
            'parent_account_id',
            'account_id'
        );
    }

    public function revenueCategories(): HasMany
{
    return $this->hasMany(
        RevenueCategory::class,
        'default_account_id',
        'account_id'
    );
}
}
