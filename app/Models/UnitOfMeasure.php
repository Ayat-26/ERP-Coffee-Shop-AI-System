<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UnitOfMeasure extends Model
{
    use HasFactory;

    protected $table = 'erp.units_of_measure';

    protected $primaryKey = 'uom_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'uom_name',
        'abbreviation',
        'uom_type',
    ];

    protected $casts = [
        'uom_id' => 'integer',
        'company_id' => 'integer',
    ];

  
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    
    public function ingredients(): HasMany
    {
        return $this->hasMany(
            Ingredient::class,
            'stock_uom_id',
            'uom_id'
        );
    }



public function getUomTypeLabelAttribute(): string
{
    return match ($this->uom_type) {
        'WEIGHT' => 'وزن',
        'VOLUME' => 'حجم',
        'COUNT' => 'عدد',
        'OTHER' => 'أخرى',
        default => 'غير محدد',
    };
}

}
