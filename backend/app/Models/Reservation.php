<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reservation extends Model
{
    protected $table = 'reservations';

    protected $primaryKey = 'reservation_id';

    public $timestamps = false;

    protected $fillable = [
        'branch_id',
        'table_id',
        'customer_id',
        'start_at',
        'end_at',
        'guests_count',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'branch_id' => 'integer',
            'table_id' => 'integer',
            'customer_id' => 'integer',
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'guests_count' => 'integer',
        ];
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function table(): BelongsTo
    {
        return $this->belongsTo(
            CafeTable::class,
            'table_id',
            'table_id'
        );
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(
            Customer::class,
            'customer_id',
            'customer_id'
        );
    }
}