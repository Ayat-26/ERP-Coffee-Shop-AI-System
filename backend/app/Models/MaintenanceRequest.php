<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaintenanceRequest extends Model
{
    protected $table = 'erp.maintenance_requests';

    protected $primaryKey = 'maintenance_request_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'asset_id',
        'branch_id',
        'reported_by',
        'assigned_to',
        'request_date',
        'priority',
        'description',
        'status',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'maintenance_request_id' => 'integer',
            'asset_id' => 'integer',
            'branch_id' => 'integer',
            'reported_by' => 'integer',
            'assigned_to' => 'integer',
            'request_date' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function asset(): BelongsTo
    {
        return $this->belongsTo(
            FixedAsset::class,
            'asset_id',
            'asset_id'
        );
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'reported_by',
            'employee_id'
        );
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'assigned_to',
            'employee_id'
        );
    }
}
