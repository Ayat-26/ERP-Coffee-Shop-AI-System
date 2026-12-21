<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiRecommendation extends Model
{
    protected $table = 'erp.ai_recommendations';

    protected $primaryKey = 'recommendation_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'execution_id',
        'branch_id',
        'recommendation_type',
        'title',
        'explanation',
        'proposed_action',
        'estimated_impact',
        'status',
        'reviewed_by',
        'reviewed_at',
    ];

    protected $casts = [
        'execution_id' => 'integer',
        'branch_id' => 'integer',
        'proposed_action' => 'array',
        'estimated_impact' => 'array',
        'reviewed_by' => 'integer',
        'reviewed_at' => 'datetime',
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
