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
        'user_id',
        'branch_id',
        'user_id'
    )->using(UserBranchAccess::class)
     ->withPivot([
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


public function activityLogs(): HasMany
{
    return $this->hasMany(ActivityLog::class, 'branch_id', 'branch_id');
}

public function aiAnomalies(): HasMany
{
    return $this->hasMany(AiAnomaly::class, 'branch_id', 'branch_id');
}

public function aiConversations(): HasMany
{
    return $this->hasMany(AiConversation::class, 'branch_id', 'branch_id');
}

public function aiForecasts(): HasMany
{
    return $this->hasMany(AiForecast::class, 'branch_id', 'branch_id');
}

public function aiModelExecutions(): HasMany
{
    return $this->hasMany(AiModelExecution::class, 'branch_id', 'branch_id');
}

public function aiRecommendations(): HasMany
{
    return $this->hasMany(AiRecommendation::class, 'branch_id', 'branch_id');
}

public function attendanceRecords(): HasMany
{
    return $this->hasMany(AttendanceRecord::class, 'branch_id', 'branch_id');
}

public function auditLogs(): HasMany
{
    return $this->hasMany(AuditLog::class, 'branch_id', 'branch_id');
}

public function bankAccounts(): HasMany
{
    return $this->hasMany(BankAccount::class, 'branch_id', 'branch_id');
}

public function branchPriceLists(): HasMany
{
    return $this->hasMany(BranchPriceList::class, 'branch_id', 'branch_id');
}

public function budgets(): HasMany
{
    return $this->hasMany(Budget::class, 'branch_id', 'branch_id');
}

public function cafeTables(): HasMany
{
    return $this->hasMany(CafeTable::class, 'branch_id', 'branch_id');
}

public function cashAccounts(): HasMany
{
    return $this->hasMany(CashAccount::class, 'branch_id', 'branch_id');
}

public function cashRegisters(): HasMany
{
    return $this->hasMany(CashRegister::class, 'branch_id', 'branch_id');
}

public function costCenters(): HasMany
{
    return $this->hasMany(CostCenter::class, 'branch_id', 'branch_id');
}

public function customerFeedback(): HasMany
{
    return $this->hasMany(CustomerFeedback::class, 'branch_id', 'branch_id');
}

public function employees(): HasMany
{
    return $this->hasMany(Employee::class, 'default_branch_id', 'branch_id');
}

public function expenseClaims(): HasMany
{
    return $this->hasMany(ExpenseClaim::class, 'branch_id', 'branch_id');
}

public function expenses(): HasMany
{
    return $this->hasMany(Expense::class, 'branch_id', 'branch_id');
}

public function fixedAssets(): HasMany
{
    return $this->hasMany(FixedAsset::class, 'branch_id', 'branch_id');
}

public function journalEntries(): HasMany
{
    return $this->hasMany(JournalEntry::class, 'branch_id', 'branch_id');
}

public function journalEntryLines(): HasMany
{
    return $this->hasMany(JournalEntryLine::class, 'branch_id', 'branch_id');
}

public function maintenanceRequests(): HasMany
{
    return $this->hasMany(MaintenanceRequest::class, 'branch_id', 'branch_id');
}

public function orders(): HasMany
{
    return $this->hasMany(Order::class, 'branch_id', 'branch_id');
}

public function payrollRuns(): HasMany
{
    return $this->hasMany(PayrollRun::class, 'branch_id', 'branch_id');
}

public function posTerminals(): HasMany
{
    return $this->hasMany(PosTerminal::class, 'branch_id', 'branch_id');
}

public function productionWorkOrders(): HasMany
{
    return $this->hasMany(ProductionWorkOrder::class, 'branch_id', 'branch_id');
}

public function purchaseOrders(): HasMany
{
    return $this->hasMany(PurchaseOrder::class, 'branch_id', 'branch_id');
}

public function purchaseRequests(): HasMany
{
    return $this->hasMany(PurchaseRequest::class, 'branch_id', 'branch_id');
}

public function purchaseReturns(): HasMany
{
    return $this->hasMany(PurchaseReturn::class, 'branch_id', 'branch_id');
}

public function reservations(): HasMany
{
    return $this->hasMany(Reservation::class, 'branch_id', 'branch_id');
}

public function salesReturns(): HasMany
{
    return $this->hasMany(SalesReturn::class, 'branch_id', 'branch_id');
}

public function shifts(): HasMany
{
    return $this->hasMany(Shift::class, 'branch_id', 'branch_id');
}

public function stockAdjustments(): HasMany
{
    return $this->hasMany(StockAdjustment::class, 'branch_id', 'branch_id');
}

public function warehouses(): HasMany
{
    return $this->hasMany(Warehouse::class, 'branch_id', 'branch_id');
}

public function workShifts(): HasMany
{
    return $this->hasMany(WorkShift::class, 'branch_id', 'branch_id');
}


}
