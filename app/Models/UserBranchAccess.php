<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserBranchAccess extends Pivot
{
    protected $table = 'erp.user_branch_access';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'branch_id',
        'can_view',
        'can_transact',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'branch_id' => 'integer',
        'can_view' => 'boolean',
        'can_transact' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'user_id',
            'user_id'
        );
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }
}