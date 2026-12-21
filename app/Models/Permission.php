<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Permission extends Model
{
    use HasFactory;

  
    protected $table = 'erp.permissions';

    protected $primaryKey = 'permission_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'permission_key',
        'description',
    ];

    protected $casts = [
        'permission_id' => 'integer',
    ];

    public function roles()
    {
        return $this->belongsToMany(
            Role::class,
            'erp.role_permissions',
            'permission_id',
            'role_id',
            'permission_id',
            'role_id'
        );
    }
}
