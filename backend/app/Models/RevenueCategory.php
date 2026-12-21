<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RevenueCategory extends Model
{
    use HasFactory;

    protected $table = 'erp.revenue_categories';

    protected $primaryKey = 'revenue_category_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'category_name',
        'default_account_id',
    ];

    protected function casts(): array
    {
        return [
            'revenue_category_id' => 'integer',
            'company_id' => 'integer',
            'default_account_id' => 'integer',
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

    public function defaultAccount(): BelongsTo
    {
        return $this->belongsTo(
            ChartOfAccount::class,
            'default_account_id',
            'account_id'
        );
    }
}
