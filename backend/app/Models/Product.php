<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;


class Product extends Model
{
    use HasFactory;

    protected $table = 'erp.products';

   
    protected $primaryKey = 'product_id';

    public $incrementing = true;

    protected $keyType = 'int';

  
    public $timestamps = false;

   
    protected $fillable = [
        'company_id',
        'category_id',
        'product_code',
        'product_name',
        'description',
        'image',
        'product_kind',
        'is_active',
    ];

   
    protected $casts = [
        'product_id' => 'integer',
        'company_id' => 'integer',
        'category_id' => 'integer',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
    ];
    protected $appends = ['image_url'];

public function getImageUrlAttribute(): ?string
{
    return $this->image
        ? \Illuminate\Support\Facades\Storage::disk('public')->url($this->image)
        : null;
}

  
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

   
    public function category(): BelongsTo
    {
        return $this->belongsTo(
            ProductCategory::class,
            'category_id',
            'category_id'
        );
    }

    
    public function variants(): HasMany
    {
        return $this->hasMany(
            ProductVariant::class,
            'product_id',
            'product_id'
        );
    }

   
    public function addons(): BelongsToMany
    {
        return $this->belongsToMany(
            Addon::class,
            'erp.product_addons',
            'product_id',
            'addon_id',
            'product_id',
            'addon_id'
        )->using(ProductAddon::class);
    }

   
    public function modifiers(): BelongsToMany
    {
        return $this->belongsToMany(
            ProductModifier::class,
            'erp.product_modifier_links',
            'product_id',
            'modifier_id',
            'product_id',
            'modifier_id'
        )->using(ProductModifierLink::class);
    }
}
