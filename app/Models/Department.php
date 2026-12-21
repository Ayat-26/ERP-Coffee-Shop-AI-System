<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Department extends Model
{
    protected $table = 'departments';

    protected $primaryKey = 'department_id';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'parent_department_id',
        'department_code',
        'department_name',
        'is_active',
    ];

   protected function casts(): array
{
    return [
        'department_id' => 'integer',
        'company_id' => 'integer',
        'parent_department_id' => 'integer',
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

    public function parent(): BelongsTo
    {
        return $this->belongsTo(
            Department::class,
            'parent_department_id',
            'department_id'
        );
    }

    public function children(): HasMany
    {
        return $this->hasMany(
            Department::class,
            'parent_department_id',
            'department_id'
        );
    }
    public function jobPositions(): HasMany
{
    return $this->hasMany(
        JobPosition::class,
        'department_id',
        'department_id'
    );
}

public function employees(): HasMany
{
    return $this->hasMany(
        Employee::class,
        'department_id',
        'department_id'
    );
}
}
