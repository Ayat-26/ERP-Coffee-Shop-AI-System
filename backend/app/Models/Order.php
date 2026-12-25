<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;


class Order extends Model
{
    protected $table = 'erp.orders';

    protected $primaryKey = 'order_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'order_no',
        'customer_id',
        'cashier_employee_id',
        'shift_id',
        'table_id',
        'pos_session_id',
        'order_type',
        'status',
        'currency_code',
        'exchange_rate_to_base',
        'subtotal_tx',
        'discount_tx',
        'tax_tx',
        'delivery_fee_tx',
        'total_tx',
        'total_base',
        'notes',
        'ordered_at',
        'completed_at',
        'cancelled_at',
    ];

    protected $casts = [
        'order_id' => 'integer',
        'company_id' => 'integer',
        'branch_id' => 'integer',
        'customer_id' => 'integer',
        'cashier_employee_id' => 'integer',
        'shift_id' => 'integer',
        'table_id' => 'integer',
        'pos_session_id' => 'integer',

        'exchange_rate_to_base' => 'decimal:10',
        'subtotal_tx' => 'decimal:4',
        'discount_tx' => 'decimal:4',
        'tax_tx' => 'decimal:4',
        'delivery_fee_tx' => 'decimal:4',
        'total_tx' => 'decimal:4',
        'total_base' => 'decimal:4',

        'ordered_at' => 'datetime',
        'completed_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'company_id', 'company_id');
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'branch_id', 'branch_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'customer_id', 'customer_id');
    }

    public function cashier(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'cashier_employee_id', 'employee_id');
    }

    public function shift(): BelongsTo
    {
        return $this->belongsTo(Shift::class, 'shift_id', 'shift_id');
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(CafeTable::class, 'table_id', 'table_id');
    }

public function posSession(): BelongsTo
{
    return $this->belongsTo(PosSession::class, 'pos_session_id', 'session_id');
}

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'order_id', 'order_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'order_id', 'order_id');
    }

    public function salesReturns(): HasMany
    {
        return $this->hasMany(SalesReturn::class, 'order_id', 'order_id');
    }

public function taxes(): HasMany
{
    return $this->hasMany(
        OrderTax::class,
        'order_id',
        'order_id'
    );
}

public function discounts(): HasMany
{
    return $this->hasMany(
        OrderDiscount::class,
        'order_id',
        'order_id'
    );
}

public function invoice(): HasOne
{
    return $this->hasOne(
        Invoice::class,
        'order_id',
        'order_id'
    );
}


public function delivery(): HasOne
{
    return $this->hasOne(Delivery::class, 'order_id', 'order_id');
}


}
