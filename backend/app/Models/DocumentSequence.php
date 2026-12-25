<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DocumentSequence extends Model
{
    protected $table = 'erp.document_sequences';

    protected $primaryKey = 'sequence_id';

    public $incrementing = true;

    protected $keyType = 'int';

    protected $fillable = [
        'company_id',
        'document_type',
        'sequence_year',
        'prefix',
        'current_number',
        'padding_length',
    ];

    protected $casts = [
        'sequence_id' => 'integer',
        'company_id' => 'integer',
        'sequence_year' => 'integer',
        'current_number' => 'integer',
        'padding_length' => 'integer',
    ];
}
