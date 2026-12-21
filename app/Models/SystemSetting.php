<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SystemSetting extends Model
{
    protected $table = 'erp.system_settings';

    protected $primaryKey = 'setting_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'setting_key',
        'setting_value',
        'is_encrypted',
        'updated_at',
    ];

    protected $casts = [
        'setting_id' => 'integer',
        'company_id' => 'integer',
        'setting_value' => 'array',
        'is_encrypted' => 'boolean',
        'updated_at' => 'datetime',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }
}
