<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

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

  
    public function user()
    {
        return $this->belongsTo(
            User::class,
            'user_id',
            'user_id'
        );
    }

  
    public function branch()
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function branches()
{
    return $this->belongsToMany(
        Branch::class,
        'erp.user_branch_access',
        'user_id',
        'branch_id'
    )->withPivot([
        'can_view',
        'can_transact',
    ]);
}
}
