<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiConfiguration extends Model
{
    protected $table = 'erp.ai_configurations';

    protected $primaryKey = 'config_id';

    public $incrementing = true;
    protected $keyType = 'int';
    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'config_key',
        'config_value',
        'description',
    ];

    protected $casts = [
        'company_id' => 'integer',
        'config_value' => 'array',
        'updated_at' => 'datetime',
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
