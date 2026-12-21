<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;


class Branch extends Model
{
    use HasFactory;

  
    protected $table = 'erp.branches';

 
    protected $primaryKey = 'branch_id';

  
    public $incrementing = true;

  
    protected $keyType = 'int';

 
    public $timestamps = false;

  
    protected $fillable = [
        'company_id',
        'branch_code',
        'branch_name',
        'phone',
        'email',
        'country_code',
        'city',
        'address',
        'timezone_name',
        'is_active',
    ];

   
    protected $casts = [
        'branch_id' => 'integer',
        'company_id' => 'integer',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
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
        'erp.user_branch_access',
        'branch_id',
        'user_id'
    )->withPivot([
        'can_view',
        'can_transact',
    ]);
}

public function recruitmentVacancies(): HasMany
{
    return $this->hasMany(
        RecruitmentVacancy::class,
        'branch_id',
        'branch_id'
    );
}

public function pettyCashAccounts(): HasMany
{
    return $this->hasMany(
        PettyCash::class,
        'branch_id',
        'branch_id'
    );
}


public function employeeAssignments(): HasMany
{
    return $this->hasMany(
        EmployeeBranchAssignment::class,
        'branch_id',
        'branch_id'
    );
}
public function customerReceipts(): HasMany
{
    return $this->hasMany(
        CustomerReceipt::class,
        'branch_id',
        'branch_id'
    );
}

}
