<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CafeTable extends Model
{
    protected $table = 'erp.cafe_tables';

    protected $primaryKey = 'table_id';

    public $timestamps = false;

    protected $fillable = [
        'branch_id',
        'table_code',
        'capacity',
        'status',
    ];

    protected $casts = [
        'table_id' => 'integer',
        'branch_id' => 'integer',
        'capacity' => 'integer',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'branch_id', 'branch_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'table_id', 'table_id');
    }
}
