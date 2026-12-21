<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AccountingMapping extends Model
{
    protected $table = 'accounting_mappings';

    protected $primaryKey = 'mapping_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'mapping_key',
        'account_id',
    ];

    protected function casts(): array
    {
        return [
            'company_id' => 'integer',
            'account_id' => 'integer',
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

    public function account(): BelongsTo
    {
        return $this->belongsTo(
            ChartOfAccount::class,
            'account_id',
            'account_id'
        );
    }
}