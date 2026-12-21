<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class RolePermission extends Pivot
{

    protected $table = 'erp.role_permissions';


    public $incrementing = false;


    public $timestamps = false;

    protected $fillable = [
        'role_id',
        'permission_id',
    ];


    protected $casts = [
        'role_id' => 'integer',
        'permission_id' => 'integer',
    ];
}
