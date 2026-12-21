<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiMessage extends Model
{
    protected $table = 'erp.ai_messages';

    protected $primaryKey = 'message_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'conversation_id',
        'sender_role',
        'message_text',
        'tool_name',
        'tool_arguments',
        'token_count',
    ];

    protected $casts = [
        'conversation_id' => 'integer',
        'tool_arguments' => 'array',
        'token_count' => 'integer',
        'created_at' => 'datetime',
    ];

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(
            AiConversation::class,
            'conversation_id',
            'conversation_id'
        );
    }

    public function feedback(): HasMany
    {
        return $this->hasMany(
            AiFeedback::class,
            'message_id',
            'message_id'
        );
    }
}
