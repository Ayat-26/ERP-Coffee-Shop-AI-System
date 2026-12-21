<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmploymentContract extends Model
{
    protected $table = 'erp.employment_contracts';

    protected $primaryKey = 'contract_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'contract_no',
        'contract_type',
        'start_date',
        'end_date',
        'basic_salary',
        'currency_code',
        'pay_frequency',
        'status',
    ];

    protected $casts = [
        'contract_id' => 'integer',
        'employee_id' => 'integer',
        'start_date' => 'date',
        'end_date' => 'date',
        'basic_salary' => 'decimal:4',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
        );
    }

    public function currency(): BelongsTo
    {
        return $this->belongsTo(
            Currency::class,
            'currency_code',
            'currency_code'
        );
    }
}
