<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LoyaltyProgram extends Model
{
    protected $table = 'loyalty_programs';

    protected $primaryKey = 'loyalty_program_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'program_name',
        'points_per_base_amount',
        'redemption_value',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'company_id' => 'integer',
            'points_per_base_amount' => 'decimal:4',
            'redemption_value' => 'decimal:4',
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
}