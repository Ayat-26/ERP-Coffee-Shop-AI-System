<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerFeedback extends Model
{
    protected $table = 'customer_feedback';

    protected $primaryKey = 'feedback_id';

    public $timestamps = false;

    protected $fillable = [
        'customer_id',
        'branch_id',
        'rating',
        'comment',
        'sentiment',
        'sentiment_score',
        'analyzed_at',
    ];

    protected function casts(): array
    {
        return [
            'customer_id' => 'integer',
            'branch_id' => 'integer',
            'rating' => 'integer',
            'sentiment_score' => 'decimal:5',
            'analyzed_at' => 'datetime',
            'created_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(
            Customer::class,
            'customer_id',
            'customer_id'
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
}
