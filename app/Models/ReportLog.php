<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportLog extends Model
{
    protected $table = 'erp.report_logs';

    protected $primaryKey = 'report_log_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'scheduled_report_id',
        'user_id',
        'report_key',
        'status',
        'file_uri',
        'error_message',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'report_log_id' => 'integer',
        'company_id' => 'integer',
        'scheduled_report_id' => 'integer',
        'user_id' => 'integer',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

 

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function scheduledReport(): BelongsTo
    {
        return $this->belongsTo(
            ScheduledReport::class,
            'scheduled_report_id',
            'scheduled_report_id'
        );
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'user_id',
            'user_id'
        );
    }
}
