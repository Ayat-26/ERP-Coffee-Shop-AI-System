<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationRecipient extends Model
{
    protected $table = 'erp.notification_recipients';

    protected $primaryKey = 'recipient_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'notification_id',
        'user_id',
        'email',
        'phone',
        'delivery_status',
        'error_message',
    ];

    protected function casts(): array
    {
        return [
            'recipient_id' => 'integer',
            'notification_id' => 'integer',
            'user_id' => 'integer',
        ];
    }

    public function notification(): BelongsTo
    {
        return $this->belongsTo(
            Notification::class,
            'notification_id',
            'notification_id'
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
