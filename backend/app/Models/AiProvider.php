<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiProvider extends Model
{
    protected $table = 'erp.ai_providers';

    protected $primaryKey = 'provider_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'provider_name',
        'provider_type',
        'base_url',
        'api_key_encrypted',
        'is_active',
    ];

    protected $casts = [
        'company_id' => 'integer',
        'is_active' => 'boolean',
    ];

    /**
     * الشركة المالكة لمزود الذكاء الاصطناعي.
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
     * نماذج الذكاء الاصطناعي التابعة لهذا المزود.
     */
    public function aiModels(): HasMany
    {
        return $this->hasMany(
            AiModelRegistry::class,
            'provider_id',
            'provider_id'
        );
    }
}
