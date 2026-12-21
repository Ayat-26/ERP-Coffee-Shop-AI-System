<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SalesReturn extends Model
{
    protected $table = 'erp.sales_returns';

    protected $primaryKey = 'sales_return_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'order_id',
        'return_no',
        'return_date',
        'reason',
        'total_tx',
        'status',
        'created_by',
        'approved_by',
    ];

    protected $casts = [
        'sales_return_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'order_id' => 'integer',
        'created_by' => 'integer',
        'approved_by' => 'integer',

        'return_date' => 'date',
        'total_tx' => 'decimal:4',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id', 'company_id');
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'branch_id', 'branch_id');
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by', 'user_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by', 'user_id');
    }

    public function lines(): HasMany
    {
        return $this->hasMany(SalesReturnLine::class, 'sales_return_id', 'sales_return_id');
    }
}
