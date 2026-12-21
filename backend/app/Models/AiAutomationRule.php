<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiAutomationRule extends Model
{
    protected $table = 'erp.ai_automation_rules';

    protected $primaryKey = 'rule_id';

    public $incrementing = true;
    protected $keyType = 'int';
    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'rule_name',
        'trigger_event',
        'condition_json',
        'action_json',
        'is_active',
        'requires_human_approval',
    ];

    protected $casts = [
        'company_id' => 'integer',
        'condition_json' => 'array',
        'action_json' => 'array',
        'is_active' => 'boolean',
        'requires_human_approval' => 'boolean',
        'created_at' => 'datetime',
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
