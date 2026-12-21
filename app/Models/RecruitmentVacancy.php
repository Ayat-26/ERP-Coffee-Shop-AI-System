<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RecruitmentVacancy extends Model
{
    protected $table = 'erp.recruitment_vacancies';

    protected $primaryKey = 'vacancy_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'position_id',
        'branch_id',
        'vacancy_title',
        'vacancies_count',
        'status',
        'opened_at',
    ];

    protected $casts = [
        'vacancy_id' => 'integer',
        'company_id' => 'integer',
        'position_id' => 'integer',
        'branch_id' => 'integer',
        'vacancies_count' => 'integer',
        'opened_at' => 'date',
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

    public function position(): BelongsTo
    {
        return $this->belongsTo(
            JobPosition::class,
            'position_id',
            'position_id'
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

    public function applicants(): HasMany
    {
        return $this->hasMany(
            JobApplicant::class,
            'vacancy_id',
            'vacancy_id'
        );
    }
}
