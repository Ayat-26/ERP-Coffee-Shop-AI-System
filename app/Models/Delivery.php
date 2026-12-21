<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Delivery extends Model
{
    protected $table = 'erp.deliveries';

    protected $primaryKey = 'delivery_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'address_id',
        'delivery_person_id',
        'status',
        'delivery_fee_tx',
        'assigned_at',
        'delivered_at',
        'notes',
    ];

    protected $casts = [
        'delivery_fee_tx' => 'decimal:4',
        'assigned_at' => 'datetime',
        'delivered_at' => 'datetime',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }

    public function address(): BelongsTo
    {
        return $this->belongsTo(CustomerAddress::class, 'address_id', 'address_id');
    }

    public function deliveryPersonnel(): BelongsTo
    {
        return $this->belongsTo(
            DeliveryPersonnel::class,
            'delivery_person_id',
            'delivery_person_id'
        );
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(
            DeliveryStatusHistory::class,
            'delivery_id',
            'delivery_id'
        );
    }
}