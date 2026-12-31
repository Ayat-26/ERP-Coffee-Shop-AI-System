<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    protected $table = 'erp.customers';

    protected $primaryKey = 'customer_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'customer_no',
        'full_name',
        'phone',
        'email',
        'customer_type',
        'tax_no',
        'notes',
        'is_active',
    ];

    protected $casts = [
        'customer_id' => 'integer',
        'company_id' => 'integer',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function orders(): HasMany
    {
        return $this->hasMany(
            Order::class,
            'customer_id',
            'customer_id'
        );
    }

    public function segmentations(): HasMany
    {
        return $this->hasMany(
            CustomerSegmentation::class,
            'customer_id',
            'customer_id'
        );
    }

    public function receipts(): HasMany
    {
        return $this->hasMany(
            CustomerReceipt::class,
            'customer_id',
            'customer_id'
        );
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(
            CustomerAddress::class,
            'customer_id',
            'customer_id'
        );
    }

    public function feedback(): HasMany
    {
        return $this->hasMany(
            CustomerFeedback::class,
            'customer_id',
            'customer_id'
        );
    }
}
