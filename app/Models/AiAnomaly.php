<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiAnomaly extends Model
{
    protected $table = 'erp.ai_anomalies';

    protected $primaryKey = 'anomaly_id';

    public $incrementing = true;
    protected $keyType = 'int';
    public $timestamps = false;

    protected $fillable = [
        'execution_id',
        'branch_id',
        'anomaly_type',
        'severity',
        'source_module',
        'source_type',
        'source_id',
        'description',
        'evidence',
        'status',
        'reviewed_by',
    ];

    protected $casts = [
        'execution_id' => 'integer',
        'branch_id' => 'integer',
        'source_id' => 'integer',
        'evidence' => 'array',
        'reviewed_by' => 'integer',
        'created_at' => 'datetime',
    ];

    public function execution(): BelongsTo
    {
        return $this->belongsTo(
            AiModelExecution::class,
            'execution_id',
            'execution_id'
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

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'reviewed_by',
            'user_id'
        );
    }
}
