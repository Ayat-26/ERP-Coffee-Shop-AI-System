<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CostCenter extends Model
{
    protected $table = 'erp.cost_centers';

    protected $primaryKey = 'cost_center_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'parent_cost_center_id',
        'cost_center_code',
        'cost_center_name',
        'is_active',
    ];

    protected $casts = [
        'cost_center_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'parent_cost_center_id' => 'integer',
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

    public function parent(): BelongsTo
    {
        return $this->belongsTo(
            self::class,
            'parent_cost_center_id',
            'cost_center_id'
        );
    }

    public function children(): HasMany
    {
        return $this->hasMany(
            self::class,
            'parent_cost_center_id',
            'cost_center_id'
        );
    }

    public function journalEntryLines(): HasMany
    {
        return $this->hasMany(
            JournalEntryLine::class,
            'cost_center_id',
            'cost_center_id'
        );
    }
}
