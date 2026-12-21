<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Employee extends Model
{
    protected $table = 'erp.employees';

    protected $primaryKey = 'employee_id';

    public $timestamps = true;

    protected $fillable = [
        'company_id',
        'employee_no',
        'first_name',
        'last_name',
        'phone',
        'email',
        'date_of_birth',
        'hire_date',
        'termination_date',
        'employment_status',
        'department_id',
        'job_title',
        'manager_employee_id',
        'default_branch_id',
        'national_id_encrypted',
        'address',
    ];

    protected $casts = [
        'employee_id' => 'integer',
        'company_id' => 'integer',
        'department_id' => 'integer',
        'manager_employee_id' => 'integer',
        'default_branch_id' => 'integer',

        'date_of_birth' => 'date',
        'hire_date' => 'date',
        'termination_date' => 'date',

        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id', 'company_id');
    }
    public function department(): BelongsTo
{
    return $this->belongsTo(
        Department::class,
        'department_id',
        'department_id'
    );
}

    public function manager(): BelongsTo
    {
        return $this->belongsTo(self::class, 'manager_employee_id', 'employee_id');
    }

    public function subordinates(): HasMany
    {
        return $this->hasMany(self::class, 'manager_employee_id', 'employee_id');
    }

    public function defaultBranch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'default_branch_id', 'branch_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'cashier_employee_id', 'employee_id');
    }

    public function receivedPayments(): HasMany
    {
        return $this->hasMany(Payment::class, 'received_by', 'employee_id');
    }

    public function pettyCashAccounts(): HasMany
{
    return $this->hasMany(
        PettyCash::class,
        'custodian_employee_id',
        'employee_id'
    );
}


/**
 * التقييمات التي حصل عليها الموظف.
 */
public function performanceReviews(): HasMany
{
    return $this->hasMany(
        PerformanceReview::class,
        'employee_id',
        'employee_id'
    );
}


public function conductedPerformanceReviews(): HasMany
{
    return $this->hasMany(
        PerformanceReview::class,
        'reviewer_employee_id',
        'employee_id'
    );
}

public function payrollSlips(): HasMany
{
    return $this->hasMany(
        PayrollSlip::class,
        'employee_id',
        'employee_id'
    );
}


public function employmentContracts(): HasMany
{
    return $this->hasMany(
        EmploymentContract::class,
        'employee_id',
        'employee_id'
    );
}

public function payrollComponents(): HasMany
{
    return $this->hasMany(
        EmployeePayrollComponent::class,
        'employee_id',
        'employee_id'
    );
}

public function loans(): HasMany
{
    return $this->hasMany(
        EmployeeLoan::class,
        'employee_id',
        'employee_id'
    );
}

public function documents(): HasMany
{
    return $this->hasMany(
        EmployeeDocument::class,
        'employee_id',
        'employee_id'
    );
}

public function branchAssignments(): HasMany
{
    return $this->hasMany(
        EmployeeBranchAssignment::class,
        'employee_id',
        'employee_id'
    );
}



public function deliveryPersonnel(): HasMany
{
    return $this->hasMany(
        DeliveryPersonnel::class,
        'employee_id',
        'employee_id'
    );
}

/**
 * سجلات حضور الموظف.
 */
public function attendanceRecords(): HasMany
{
    return $this->hasMany(
        AttendanceRecord::class,
        'employee_id',
        'employee_id'
    );
}

/**
 * جداول دوام الموظف.
 */
public function schedules(): HasMany
{
    return $this->hasMany(
        EmployeeSchedule::class,
        'employee_id',
        'employee_id'
    );
}

/**
 * مطالبات المصروفات الخاصة بالموظف.
 */
public function expenseClaims(): HasMany
{
    return $this->hasMany(
        ExpenseClaim::class,
        'employee_id',
        'employee_id'
    );
}

/**
 * أرصدة إجازات الموظف.
 */
public function leaveBalances(): HasMany
{
    return $this->hasMany(
        LeaveBalance::class,
        'employee_id',
        'employee_id'
    );
}

/**
 * طلبات إجازات الموظف.
 */
public function leaveRequests(): HasMany
{
    return $this->hasMany(
        LeaveRequest::class,
        'employee_id',
        'employee_id'
    );
}

/**
 * طلبات الصيانة المسندة إلى الموظف.
 */
public function assignedMaintenanceRequests(): HasMany
{
    return $this->hasMany(
        MaintenanceRequest::class,
        'assigned_to',
        'employee_id'
    );
}

/**
 * طلبات الصيانة التي أبلغ عنها الموظف.
 */
public function reportedMaintenanceRequests(): HasMany
{
    return $this->hasMany(
        MaintenanceRequest::class,
        'reported_by',
        'employee_id'
    );
}

/**
 * طلبات الشراء التي أنشأها الموظف.
 */
public function purchaseRequests(): HasMany
{
    return $this->hasMany(
        PurchaseRequest::class,
        'requested_by',
        'employee_id'
    );
}

/**
 * الورديات المسجلة للموظف.
 */
public function shifts(): HasMany
{
    return $this->hasMany(
        Shift::class,
        'employee_id',
        'employee_id'
    );
}

/**
 * حساب المستخدم المرتبط بالموظف.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(
        User::class,
        'employee_id',
        'employee_id'
    );
}



}
