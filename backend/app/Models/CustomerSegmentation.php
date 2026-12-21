<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerSegmentation extends Model
{
    protected $table = 'erp.customer_segmentation';

    protected $primaryKey = 'segment_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'customer_id',
        'segment_name',
        'rfm_recency',
        'rfm_frequency',
        'rfm_monetary',
        'lifetime_value',
    ];

    protected $casts = [
        'company_id' => 'integer',
        'customer_id' => 'integer',
        'rfm_recency' => 'decimal:2',
        'rfm_frequency' => 'decimal:2',
        'rfm_monetary' => 'decimal:4',
        'lifetime_value' => 'decimal:4',
        'last_calculated_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(
            Customer::class,
            'customer_id',
            'customer_id'
        );
    }
}