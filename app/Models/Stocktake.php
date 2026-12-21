<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Stocktake extends Model
{
    use HasFactory;

    protected $table = 'erp.stocktakes';

    protected $primaryKey = 'stocktake_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'warehouse_id',
        'stocktake_no',
        'stocktake_date',
        'status',
        'created_by',
        'approved_by',
    ];

    protected $casts = [
        'stocktake_id' => 'integer',
        'warehouse_id' => 'integer',
        'created_by' => 'integer',
        'approved_by' => 'integer',
        'stocktake_date' => 'datetime',
    ];

  
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(
            Warehouse::class,
            'warehouse_id',
            'warehouse_id'
        );
    }

 
    public function creator(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'created_by',
            'user_id'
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
            StocktakeLine::class,
            'stocktake_id',
            'stocktake_id'
        );
    }
}
