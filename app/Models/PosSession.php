<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PosSession extends Model
{
    protected $table = 'erp.pos_sessions';

    protected $primaryKey = 'session_id';

    public $timestamps = false;

    protected $fillable = [
        'terminal_id',
        'shift_id',
        'opened_by',
        'closed_by',
        'opened_at',
        'closed_at',
        'opening_cash',
        'closing_cash',
        'status',
    ];

    protected $casts = [
        'session_id' => 'integer',
        'terminal_id' => 'integer',
        'shift_id' => 'integer',
        'opened_by' => 'integer',
        'closed_by' => 'integer',

        'opened_at' => 'datetime',
        'closed_at' => 'datetime',

        'opening_cash' => 'decimal:4',
        'closing_cash' => 'decimal:4',
    ];

    public function shift(): BelongsTo
    {
        return $this->belongsTo(Shift::class, 'shift_id', 'shift_id');
    }

    public function opener(): BelongsTo
    {
        return $this->belongsTo(User::class, 'opened_by', 'user_id');
    }

    public function closer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by', 'user_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'pos_session_id', 'session_id');
    }

    public function terminal(): BelongsTo
{
    return $this->belongsTo(
        PosTerminal::class,
        'terminal_id',
        'terminal_id'
    );
}
}
