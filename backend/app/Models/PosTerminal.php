<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PosTerminal extends Model
{
    protected $table = 'pos_terminals';

    protected $primaryKey = 'terminal_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'branch_id',
        'cash_register_id',
        'terminal_code',
        'terminal_name',
        'device_serial',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'company_id' => 'integer',
            'branch_id' => 'integer',
            'cash_register_id' => 'integer',
            'is_active' => 'boolean',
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

    public function cashRegister(): BelongsTo
    {
        return $this->belongsTo(
            CashRegister::class,
            'cash_register_id',
            'cash_register_id'
        );
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(
            PosSession::class,
            'terminal_id',
            'terminal_id'
        );
    }
}
