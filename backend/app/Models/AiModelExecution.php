<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiModelExecution extends Model
{
    protected $table = 'erp.ai_model_executions';

    protected $primaryKey = 'execution_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'ai_model_id',
        'branch_id',
        'execution_purpose',
        'status',
        'input_metadata',
        'output_metadata',
        'error_message',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'ai_model_id' => 'integer',
        'branch_id' => 'integer',
        'input_metadata' => 'array',
        'output_metadata' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'created_at' => 'datetime',
    ];

    /**
     * نموذج الذكاء الاصطناعي المستخدم في التنفيذ.
     */
    public function aiModel(): BelongsTo
    {
        return $this->belongsTo(
            AiModelRegistry::class,
            'ai_model_id',
            'ai_model_id'
        );
    }

    /**
     * الفرع الذي تمت فيه العملية.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    /**
     * الحالات الشاذة المكتشفة أثناء التنفيذ.
     */
    public function anomalies(): HasMany
    {
        return $this->hasMany(
            AiAnomaly::class,
            'execution_id',
            'execution_id'
        );
    }

    /**
     * عمليات استخراج البيانات من المستندات.
     */
    public function documentExtractions(): HasMany
    {
        return $this->hasMany(
            AiDocumentExtraction::class,
            'execution_id',
            'execution_id'
        );
    }

    /**
     * التنبؤات الناتجة عن التنفيذ.
     */
    public function forecasts(): HasMany
    {
        return $this->hasMany(
            AiForecast::class,
            'execution_id',
            'execution_id'
        );
    }

    /**
     * التوصيات الناتجة عن التنفيذ.
     */
    public function recommendations(): HasMany
    {
        return $this->hasMany(
            AiRecommendation::class,
            'execution_id',
            'execution_id'
        );
    }

    /**
     * سجلات استخدام النموذج.
     */
    public function usageLogs(): HasMany
    {
        return $this->hasMany(
            AiUsageLog::class,
            'execution_id',
            'execution_id'
        );
    }
}
