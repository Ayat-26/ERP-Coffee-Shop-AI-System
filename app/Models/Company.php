<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;


class Company extends Model
{
    use HasFactory;

    protected $table = 'erp.companies';

   
    protected $primaryKey = 'company_id';

   
    public $incrementing = true;

 
    protected $keyType = 'int';


    public $timestamps = true;

  
    protected $fillable = [
        'company_code',
        'legal_name',
        'trading_name',
        'tax_registration_no',
        'base_currency_code',
        'timezone_name',
        'fiscal_year_start_month',
        'is_active',
    ];

 
    protected $casts = [
        'company_id' => 'integer',
        'fiscal_year_start_month' => 'integer',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function users(): HasMany
{
    return $this->hasMany(
        User::class,
        'company_id',
        'company_id'
    );
}

public function roles(): HasMany
{
    return $this->hasMany(
        Role::class,
        'company_id',
        'company_id'
    );
}

public function products(): HasMany
{
    return $this->hasMany(
        Product::class,
        'company_id',
        'company_id'
    );
}

public function customers(): HasMany
{
    return $this->hasMany(
        Customer::class,
        'company_id',
        'company_id'
    );
}

public function suppliers(): HasMany
{
    return $this->hasMany(
        Supplier::class,
        'company_id',
        'company_id'
    );
}

public function employees(): HasMany
{
    return $this->hasMany(
        Employee::class,
        'company_id',
        'company_id'
    );
}

public function warehouses(): HasMany
{
    return $this->hasMany(
        Warehouse::class,
        'company_id',
        'company_id'
    );
}

public function bankAccounts(): HasMany
{
    return $this->hasMany(
        BankAccount::class,
        'company_id',
        'company_id'
    );
}


    public function supplierContracts(): HasMany
{
    return $this->hasMany(
        SupplierContract::class,
        'company_id',
        'company_id'
    );
}

public function systemSettings(): HasMany
{
    return $this->hasMany(
        SystemSetting::class,
        'company_id',
        'company_id'
    );
}

public function scheduledReports(): HasMany
{
    return $this->hasMany(
        ScheduledReport::class,
        'company_id',
        'company_id'
    );
}

public function reportLogs(): HasMany
{
    return $this->hasMany(
        ReportLog::class,
        'company_id',
        'company_id'
    );
}

public function recruitmentVacancies(): HasMany
{
    return $this->hasMany(
        RecruitmentVacancy::class,
        'company_id',
        'company_id'
    );
}

public function pettyCashAccounts(): HasMany
{
    return $this->hasMany(
        PettyCash::class,
        'company_id',
        'company_id'
    );
}

public function payrollComponents(): HasMany
{
    return $this->hasMany(
        PayrollComponent::class,
        'company_id',
        'company_id'
    );
}


public function deliveryPersonnel(): HasMany
{
    return $this->hasMany(
        DeliveryPersonnel::class,
        'company_id',
        'company_id'
    );
}

public function customerSegmentations(): HasMany
{
    return $this->hasMany(
        CustomerSegmentation::class,
        'company_id',
        'company_id'
    );
}



public function backgroundJobs(): HasMany
{
    return $this->hasMany(
        BackgroundJob::class,
        'company_id',
        'company_id'
    );
}

public function automationRules(): HasMany
{
    return $this->hasMany(
        AutomationRule::class,
        'company_id',
        'company_id'
    );
}

public function assetCategories(): HasMany
{
    return $this->hasMany(
        AssetCategory::class,
        'company_id',
        'company_id'
    );
}


public function fixedAssets(): HasMany
{
    return $this->hasMany(
        FixedAsset::class,
        'company_id',
        'company_id'
    );
}

public function cashAccounts(): HasMany
{
    return $this->hasMany(
        CashAccount::class,
        'company_id',
        'company_id'
    );
}

public function shifts(): HasMany
{
    return $this->hasMany(
        Shift::class,
        'company_id',
        'company_id'
    );
}
public function branches(): HasMany
{
    return $this->hasMany(
        Branch::class,
        'company_id',
        'company_id'
    );
}



public function accountingMappings(): HasMany
{
    return $this->hasMany(AccountingMapping::class, 'company_id', 'company_id');
}

public function activityLogs(): HasMany
{
    return $this->hasMany(ActivityLog::class, 'company_id', 'company_id');
}

public function addons(): HasMany
{
    return $this->hasMany(Addon::class, 'company_id', 'company_id');
}

public function aiAutomationRules(): HasMany
{
    return $this->hasMany(AiAutomationRule::class, 'company_id', 'company_id');
}

public function aiConfigurations(): HasMany
{
    return $this->hasMany(AiConfiguration::class, 'company_id', 'company_id');
}

public function aiDatasets(): HasMany
{
    return $this->hasMany(AiDataset::class, 'company_id', 'company_id');
}

public function aiModelRegistries(): HasMany
{
    return $this->hasMany(AiModelRegistry::class, 'company_id', 'company_id');
}

public function aiProviders(): HasMany
{
    return $this->hasMany(AiProvider::class, 'company_id', 'company_id');
}

public function aiUsageLogs(): HasMany
{
    return $this->hasMany(AiUsageLog::class, 'company_id', 'company_id');
}

public function auditLogs(): HasMany
{
    return $this->hasMany(AuditLog::class, 'company_id', 'company_id');
}

public function budgets(): HasMany
{
    return $this->hasMany(Budget::class, 'company_id', 'company_id');
}

public function businessSettings(): HasMany
{
    return $this->hasMany(BusinessSetting::class, 'company_id', 'company_id');
}

public function cashRegisters(): HasMany
{
    return $this->hasMany(CashRegister::class, 'company_id', 'company_id');
}

public function chartOfAccounts(): HasMany
{
    return $this->hasMany(ChartOfAccount::class, 'company_id', 'company_id');
}

public function costCenters(): HasMany
{
    return $this->hasMany(CostCenter::class, 'company_id', 'company_id');
}

public function departments(): HasMany
{
    return $this->hasMany(Department::class, 'company_id', 'company_id');
}

public function discounts(): HasMany
{
    return $this->hasMany(Discount::class, 'company_id', 'company_id');
}

public function exchangeRates(): HasMany
{
    return $this->hasMany(ExchangeRate::class, 'company_id', 'company_id');
}

public function expenseCategories(): HasMany
{
    return $this->hasMany(ExpenseCategory::class, 'company_id', 'company_id');
}

public function expenseClaims(): HasMany
{
    return $this->hasMany(ExpenseClaim::class, 'company_id', 'company_id');
}

public function expenses(): HasMany
{
    return $this->hasMany(Expense::class, 'company_id', 'company_id');
}

public function financialYears(): HasMany
{
    return $this->hasMany(FinancialYear::class, 'company_id', 'company_id');
}

public function fiscalYears(): HasMany
{
    return $this->hasMany(FiscalYear::class, 'company_id', 'company_id');
}

public function ingredientSubstitutions(): HasMany
{
    return $this->hasMany(IngredientSubstitution::class, 'company_id', 'company_id');
}

public function ingredients(): HasMany
{
    return $this->hasMany(Ingredient::class, 'company_id', 'company_id');
}

public function jobPositions(): HasMany
{
    return $this->hasMany(JobPosition::class, 'company_id', 'company_id');
}

public function journalEntries(): HasMany
{
    return $this->hasMany(JournalEntry::class, 'company_id', 'company_id');
}

public function leaveTypes(): HasMany
{
    return $this->hasMany(LeaveType::class, 'company_id', 'company_id');
}

public function loyaltyPrograms(): HasMany
{
    return $this->hasMany(LoyaltyProgram::class, 'company_id', 'company_id');
}

public function marketingCampaigns(): HasMany
{
    return $this->hasMany(MarketingCampaign::class, 'company_id', 'company_id');
}

public function notificationTemplates(): HasMany
{
    return $this->hasMany(NotificationTemplate::class, 'company_id', 'company_id');
}

public function notifications(): HasMany
{
    return $this->hasMany(Notification::class, 'company_id', 'company_id');
}

public function orders(): HasMany
{
    return $this->hasMany(Order::class, 'company_id', 'company_id');
}

public function payrollPeriods(): HasMany
{
    return $this->hasMany(PayrollPeriod::class, 'company_id', 'company_id');
}

public function posTerminals(): HasMany
{
    return $this->hasMany(PosTerminal::class, 'company_id', 'company_id');
}

public function priceLists(): HasMany
{
    return $this->hasMany(PriceList::class, 'company_id', 'company_id');
}

public function productCategories(): HasMany
{
    return $this->hasMany(ProductCategory::class, 'company_id', 'company_id');
}

public function productModifiers(): HasMany
{
    return $this->hasMany(ProductModifier::class, 'company_id', 'company_id');
}

public function purchaseOrders(): HasMany
{
    return $this->hasMany(PurchaseOrder::class, 'company_id', 'company_id');
}

public function purchaseRequests(): HasMany
{
    return $this->hasMany(PurchaseRequest::class, 'company_id', 'company_id');
}

public function purchaseReturns(): HasMany
{
    return $this->hasMany(PurchaseReturn::class, 'company_id', 'company_id');
}

public function reorderRules(): HasMany
{
    return $this->hasMany(ReorderRule::class, 'company_id', 'company_id');
}

public function salesReturns(): HasMany
{
    return $this->hasMany(SalesReturn::class, 'company_id', 'company_id');
}

public function stockAdjustments(): HasMany
{
    return $this->hasMany(StockAdjustment::class, 'company_id', 'company_id');
}

public function stockTransfers(): HasMany
{
    return $this->hasMany(StockTransfer::class, 'company_id', 'company_id');
}

public function taxRates(): HasMany
{
    return $this->hasMany(TaxRate::class, 'company_id', 'company_id');
}
public function unitsOfMeasure(): HasMany
{
    return $this->hasMany(
        UnitOfMeasure::class,
        'company_id',
        'company_id'
    );
}


public function revenueCategories(): HasMany
{
    return $this->hasMany(
        RevenueCategory::class,
        'company_id',
        'company_id'
    );
}


}
