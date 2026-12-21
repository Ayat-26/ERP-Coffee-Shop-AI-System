<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DeliveryPersonnel extends Model
{
    protected $table = 'erp.delivery_personnel';

    protected $primaryKey = 'delivery_person_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'employee_id',
        'full_name',
        'phone',
        'vehicle_type',
        'vehicle_plate',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id', 'company_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id', 'employee_id');
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(
            Delivery::class,
            'delivery_person_id',
            'delivery_person_id'
        );
    }
}
