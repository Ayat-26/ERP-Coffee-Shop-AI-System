<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeDocument extends Model
{
    protected $table = 'erp.employee_documents';

    protected $primaryKey = 'employee_document_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'employee_id',
        'document_type',
        'document_no',
        'file_uri',
        'issue_date',
        'expiry_date',
    ];

    protected $casts = [
        'employee_document_id' => 'integer',
        'employee_id' => 'integer',
        'issue_date' => 'date',
        'expiry_date' => 'date',
        'created_at' => 'datetime',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id',
            'employee_id'
        );
    }
}
