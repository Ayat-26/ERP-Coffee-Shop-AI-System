<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
    use Illuminate\Database\Eloquent\Relations\HasMany;


class CustomerAddress extends Model
{
    protected $table = 'customer_addresses';

    protected $primaryKey = 'address_id';

    public $timestamps = false;

    protected $fillable = [
        'customer_id',
        'label',
        'address_text',
        'city',
        'landmark',
        'is_default',
    ];

    protected function casts(): array
    {
        return [
            'customer_id' => 'integer',
            'is_default' => 'boolean',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(
            Customer::class,
            'customer_id',
            'customer_id'
        );
    }


public function deliveries(): HasMany
{
    return $this->hasMany(Delivery::class, 'address_id', 'address_id');
}
}