<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    use HasFactory;

 
    protected $table = 'erp.roles';

    protected $primaryKey = 'role_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'role_name',
        'description',
    ];

    protected $casts = [
        'role_id' => 'integer',
        'company_id' => 'integer',
    ];

    public function company()
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function users()
    {
        return $this->belongsToMany(
            User::class,
            'erp.user_roles',
            'role_id',
            'user_id',
            'role_id',
            'user_id'
        );
    }

    public function permissions()
    {
        return $this->belongsToMany(
            Permission::class,
            'erp.role_permissions',
            'role_id',
            'permission_id',
            'role_id',
            'permission_id'
        );
    }
}
