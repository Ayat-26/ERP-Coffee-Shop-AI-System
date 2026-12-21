<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiDataset extends Model
{
    protected $table = 'erp.ai_datasets';

    protected $primaryKey = 'dataset_id';

    public $incrementing = true;
    protected $keyType = 'int';
    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'dataset_name',
        'dataset_type',
        'source_query',
        'last_refreshed_at',
        'description',
    ];

    protected $casts = [
        'company_id' => 'integer',
        'last_refreshed_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }
}
