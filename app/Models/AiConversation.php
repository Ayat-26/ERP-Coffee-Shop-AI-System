<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiConversation extends Model
{
    protected $table = 'erp.ai_conversations';

    protected $primaryKey = 'conversation_id';

    public $incrementing = true;
    protected $keyType = 'int';
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'branch_id',
        'title',
        'language_code',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'branch_id' => 'integer',
        'created_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'user_id');
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'branch_id', 'branch_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(
            AiMessage::class,
            'conversation_id',
            'conversation_id'
        );
    }
}
