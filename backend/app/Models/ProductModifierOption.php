<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductModifierOption extends Model
{
    use HasFactory;

    protected $table = 'erp.product_modifier_options';

    protected $primaryKey = 'option_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'modifier_id',
        'option_name',
        'price_delta',
        'is_default',
    ];

    protected $casts = [
        'option_id' => 'integer',
        'modifier_id' => 'integer',
        'price_delta' => 'decimal:2',
        'is_default' => 'boolean',
    ];

   
    public function modifier()
    {
        return $this->belongsTo(
            ProductModifier::class,
            'modifier_id',
            'modifier_id'
        );
    }
}
