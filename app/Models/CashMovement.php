<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CashMovement extends Model
{
    protected $table = 'erp.cash_movements';

    protected $primaryKey = 'cash_movement_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'cash_account_id',
        'shift_id',
        'movement_type',
        'amount',
        'reference_type',
        'reference_id',
        'description',
        'created_by',
    ];

    protected $casts = [
        'cash_movement_id' => 'integer',
        'cash_account_id' => 'integer',
        'shift_id' => 'integer',
        'amount' => 'decimal:4',
        'reference_id' => 'integer',
        'created_by' => 'integer',
        'created_at' => 'datetime',
    ];

    /**
     * حساب النقدية المرتبط بالحركة.
     */
    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(
            CashAccount::class,
            'cash_account_id',
            'cash_account_id'
        );
    }

    /**
     * الوردية المرتبطة بالحركة.
     */
    public function shift(): BelongsTo
    {
        return $this->belongsTo(
            Shift::class,
            'shift_id',
            'shift_id'
        );
    }

    /**
     * المستخدم الذي سجل الحركة.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'created_by',
            'user_id'
        );
    }
}
