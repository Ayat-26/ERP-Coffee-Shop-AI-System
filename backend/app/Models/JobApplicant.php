<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobApplicant extends Model
{
    protected $table = 'erp.job_applicants';

    protected $primaryKey = 'applicant_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'vacancy_id',
        'full_name',
        'phone',
        'email',
        'cv_url',
        'application_status',
        'applied_at',
    ];

    protected $casts = [
        'applicant_id' => 'integer',
        'vacancy_id' => 'integer',
        'applied_at' => 'datetime',
    ];

  
    public function vacancy(): BelongsTo
    {
        return $this->belongsTo(
            RecruitmentVacancy::class,
            'vacancy_id',
            'vacancy_id'
        );
    }
}
