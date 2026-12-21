<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiModelRegistry extends Model
{
    protected $table = 'erp.ai_model_registry';

    protected $primaryKey = 'ai_model_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'provider_id',
        'model_name',
        'model_type',
        'provider',
        'model_version',
        'deployment_type',
        'is_active',
    ];

    protected $casts = [
        'company_id' => 'integer',
        'provider_id' => 'integer',
        'is_active' => 'boolean',
    ];

    /**
     * الشركة المالكة للنموذج.
     */
    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    /**
     * مزود الذكاء الاصطناعي المرتبط بالنموذج.
     */
    public function aiProvider(): BelongsTo
    {
        return $this->belongsTo(
            AiProvider::class,
            'provider_id',
            'provider_id'
        );
    }

    /**
     * عمليات تنفيذ النموذج.
     */
    public function executions(): HasMany
    {
        return $this->hasMany(
            AiModelExecution::class,
            'ai_model_id',
            'ai_model_id'
        );
    }
}
