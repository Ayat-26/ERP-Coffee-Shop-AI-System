<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiDocumentExtraction extends Model
{
    protected $table = 'erp.ai_document_extractions';

    protected $primaryKey = 'extraction_id';

    public $incrementing = true;
    protected $keyType = 'int';
    public $timestamps = false;

    protected $fillable = [
        'execution_id',
        'document_type',
        'file_uri',
        'extracted_data',
        'confidence_score',
        'review_status',
        'reviewed_by',
    ];

    protected $casts = [
        'execution_id' => 'integer',
        'extracted_data' => 'array',
        'confidence_score' => 'decimal:5',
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

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'reviewed_by',
            'user_id'
        );
    }
}
