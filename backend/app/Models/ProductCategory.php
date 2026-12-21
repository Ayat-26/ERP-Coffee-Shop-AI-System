<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductCategory extends Model
{
    use HasFactory;

    protected $table = 'erp.product_categories';

    protected $primaryKey = 'category_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'company_id',
        'parent_category_id',
        'category_name',
        'is_active',
    ];

    protected $casts = [
        'category_id' => 'integer',
        'company_id' => 'integer',
        'parent_category_id' => 'integer',
        'is_active' => 'boolean',
    ];

    public function company()
    {
        return $this->belongsTo(
            Company::class,
            'company_id',
            'company_id'
        );
    }

    public function parent()
    {
        return $this->belongsTo(
            ProductCategory::class,
            'parent_category_id',
            'category_id'
        );
    }

  
    public function children()
    {
        return $this->hasMany(
            ProductCategory::class,
            'parent_category_id',
            'category_id'
        );
    }
}
