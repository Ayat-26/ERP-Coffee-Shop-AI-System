<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Notification extends Model
{
    protected $table = 'erp.notifications';

    protected $primaryKey = 'notification_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'user_id',
        'template_id',
        'channel',
        'title',
        'body',
        'status',
        'sent_at',
        'read_at',
    ];

    protected function casts(): array
    {
        return [
            'notification_id' => 'integer',
            'company_id' => 'integer',
            'user_id' => 'integer',
            'template_id' => 'integer',
            'sent_at' => 'datetime',
            'read_at' => 'datetime',
            'created_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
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

    public function template(): BelongsTo
    {
        return $this->belongsTo(
            NotificationTemplate::class,
            'template_id',
            'template_id'
        );
    }

    public function recipients(): HasMany
    {
        return $this->hasMany(
            NotificationRecipient::class,
            'notification_id',
            'notification_id'
        );
    }
}
