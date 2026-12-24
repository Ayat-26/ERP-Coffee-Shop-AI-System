<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Addon extends Model
{
    use HasFactory;

    protected $table = 'erp.addons';

    protected $primaryKey = 'addon_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'addon_name',
        'price',
        'is_active',
    ];

    protected $casts = [
        'addon_id' => 'integer',
        'company_id' => 'integer',
        'price' => 'decimal:4',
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

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(
            Product::class,
            'erp.product_addons',
            'addon_id',
            'product_id',
            'addon_id',
            'product_id'
        )->using(ProductAddon::class);
    }
}
