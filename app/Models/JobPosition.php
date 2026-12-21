<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JobPosition extends Model
{
    protected $table = 'erp.job_positions';

    protected $primaryKey = 'position_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'department_id',
        'position_title',
        'description',
        'is_active',
    ];

    protected $casts = [
        'position_id' => 'integer',
        'company_id' => 'integer',
        'department_id' => 'integer',
        'is_active' => 'boolean',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relationships
    |--------------------------------------------------------------------------
    */

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(
            Department::class,
            'department_id',
            'department_id'
        );
    }

    public function recruitmentVacancies(): HasMany
    {
        return $this->hasMany(
            RecruitmentVacancy::class,
            'position_id',
            'position_id'
        );
    }
}
