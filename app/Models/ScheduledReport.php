<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ScheduledReport extends Model
{
    protected $table = 'erp.scheduled_reports';

    protected $primaryKey = 'scheduled_report_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'report_key',
        'report_params',
        'schedule_cron',
        'recipients',
        'format',
        'is_active',
        'last_run_at',
        'next_run_at',
    ];

    protected $casts = [
        'scheduled_report_id' => 'integer',
        'company_id' => 'integer',
        'report_params' => 'array',
        'recipients' => 'array',
        'is_active' => 'boolean',
        'last_run_at' => 'datetime',
        'next_run_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function reportLogs(): HasMany
    {
        return $this->hasMany(
            ReportLog::class,
            'scheduled_report_id',
            'scheduled_report_id'
        );
    }

    
}

