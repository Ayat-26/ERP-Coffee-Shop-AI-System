<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BranchPriceList extends Model
{
    protected $table = 'branch_price_lists';

    public $timestamps = false;

    protected $guarded = [];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(
            Branch::class,
            'branch_id',
            'branch_id'
        );
    }

    public function priceList(): BelongsTo
    {
        return $this->belongsTo(
            PriceList::class,
            'price_list_id',
            'price_list_id'
        );
    }
}