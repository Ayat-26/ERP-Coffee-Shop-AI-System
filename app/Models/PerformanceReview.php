<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PerformanceReview extends Model
{
    protected $table = 'erp.performance_reviews';

    protected $primaryKey = 'review_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'reviewer_employee_id',
        'review_period_start',
        'review_period_end',
        'score',
        'strengths',
        'improvement_areas',
        'goals',
    ];

    protected $casts = [
        'review_id' => 'integer',
        'employee_id' => 'integer',
        'reviewer_employee_id' => 'integer',

        'review_period_start' => 'date',
        'review_period_end' => 'date',

        'score' => 'decimal:2',
    ];

    /**
     * الموظف الذي يتم تقييم أدائه.
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
        );
    }

    /**
     * الموظف الذي أجرى التقييم.
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'reviewer_employee_id',
            'employee_id'
        );
    }
}
