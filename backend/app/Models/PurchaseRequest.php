<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseRequest extends Model
{
    protected $table = 'erp.purchase_requests';

    protected $primaryKey = 'purchase_request_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'request_no',
        'requested_by',
        'request_date',
        'needed_by',
        'reason',
        'status',
        'approved_by',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'purchase_request_id' => 'integer',
            'company_id' => 'integer',
            'branch_id' => 'integer',
            'requested_by' => 'integer',
            'approved_by' => 'integer',

            'request_date' => 'date',
            'needed_by' => 'date',
            'approved_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'requested_by',
            'employee_id'
        );
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'approved_by',
            'user_id'
        );
    }

    public function lines(): HasMany
{
    return $this->hasMany(
        PurchaseRequestLine::class,
        'purchase_request_id',
        'purchase_request_id'
    );
}
}
