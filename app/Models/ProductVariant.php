<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductVariant extends Model
{
    use HasFactory;

    protected $table = 'erp.product_variants';

    protected $primaryKey = 'variant_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'variant_name',
        'sku',
        'barcode',
        'is_active',
    ];

    protected $casts = [
        'variant_id' => 'integer',
        'product_id' => 'integer',
        'is_active' => 'boolean',
    ];

  
    public function product(): BelongsTo
    {
        return $this->belongsTo(
            Product::class,
            'product_id',
            'product_id'
        );
    }
}
