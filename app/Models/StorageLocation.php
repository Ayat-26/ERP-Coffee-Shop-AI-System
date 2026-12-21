<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StorageLocation extends Model
{
    protected $table = 'erp.storage_locations';

    protected $primaryKey = 'location_id';

    public $timestamps = false;

    protected $fillable = [
        'warehouse_id',
        'location_code',
        'location_name',
        'is_active',
    ];

    protected $casts = [
        'location_id' => 'integer',
        'warehouse_id' => 'integer',
        'is_active' => 'boolean',
    ];

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'warehouse_id',
            'warehouse_id'
        );
    }
}
