<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserSession extends Model
{
    protected $table = 'erp.user_sessions';
    

    protected $primaryKey = 'session_id';
public $incrementing = true;

protected $keyType = 'int';
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'session_token_hash',
        'ip_address',
        'user_agent',
        'started_at',
        'last_activity_at',
        'expires_at',
        'revoked_at',
        'is_active',
    ];
    protected $hidden = [
    'session_token_hash',
];

    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'started_at' => 'datetime',
            'last_activity_at' => 'datetime',
            'expires_at' => 'datetime',
            'revoked_at' => 'datetime',
            'is_active' => 'boolean',
        ];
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