<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Notifications\ResetPasswordNotification;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

  
    protected $table = 'erp.users';


    protected $primaryKey = 'user_id';

 
    public $incrementing = true;

  
    protected $keyType = 'int';

  
    public $timestamps = false;

  
    protected $fillable = [
        'company_id',
        'employee_id',
        'username',
        'email',
        'password_hash',
        'is_active',
        'mfa_enabled',
        'last_login_at',
    ];

   
    protected $hidden = [
        'password_hash',
    ];

  
    protected $casts = [
        'user_id' => 'integer',
        'company_id' => 'integer',
        'employee_id' => 'integer',
        'is_active' => 'boolean',
        'mfa_enabled' => 'boolean',
        'last_login_at' => 'datetime',
        'created_at' => 'datetime',
        'password_hash' => 'hashed',
    ];

  
    public function getAuthPasswordName(): string
    {
        return 'password_hash';
    }

  
    public function company()
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

  
  public function roles()
{
    return $this->belongsToMany(
        Role::class,
        'erp.user_roles',
        'user_id',
        'role_id',
        'user_id',
        'role_id'
    )->using(UserRole::class);
}

    public function reportLogs(): HasMany
{
    return $this->hasMany(
        ReportLog::class,
        'user_id',
        'user_id'
    );
}


public function deliveryStatusHistory(): HasMany
{
    return $this->hasMany(
        DeliveryStatusHistory::class,
        'created_by',
        'user_id'
    );
}



public function createdCashMovements(): HasMany
{
    return $this->hasMany(
        CashMovement::class,
        'created_by',
        'user_id'
    );
}

public function branches()
{
    return $this->belongsToMany(
        Branch::class,
        'erp.user_branch_access',
        'user_id',
        'branch_id',
        'user_id',
        'branch_id'
    )->using(UserBranchAccess::class)
     ->withPivot([
         'can_view',
         'can_transact',
     ]);
}


public function getEmailForPasswordReset(): string
{
    return $this->email;
}


/**
 * إرسال إشعار استعادة كلمة المرور المخصص.
 */
public function sendPasswordResetNotification($token): void
{
    $this->notify(new ResetPasswordNotification($token));
}



}
