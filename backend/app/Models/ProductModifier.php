<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductModifier extends Model
{
    use HasFactory;

    protected $table = 'erp.product_modifiers';

    protected $primaryKey = 'modifier_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'modifier_name',
        'modifier_type',
        'is_required',
        'is_active',
    ];

    protected $casts = [
        'modifier_id' => 'integer',
        'company_id' => 'integer',
        'is_required' => 'boolean',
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

    public function options(): HasMany
    {
        return $this->hasMany(
            ProductModifierOption::class,
            'modifier_id',
            'modifier_id'
        );
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(
            Product::class,
            'erp.product_modifier_links',
            'modifier_id',
            'product_id',
            'modifier_id',
            'product_id'
        )->using(ProductModifierLink::class);
    }
}
