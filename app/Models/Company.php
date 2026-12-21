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


}
