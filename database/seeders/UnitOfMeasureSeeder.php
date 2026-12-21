<?php

namespace Database\Seeders;

use App\Models\UnitOfMeasure;
use Illuminate\Database\Seeder;

class UnitOfMeasureSeeder extends Seeder
{
    public function run(): void
    {
        $companyId = 1;

        $units = [
            [
                'uom_name' => 'جرام',
                'abbreviation' => 'g',
                'uom_type' => 'WEIGHT',
            ],
            [
                'uom_name' => 'كيلوجرام',
                'abbreviation' => 'kg',
                'uom_type' => 'WEIGHT',
            ],
            [
                'uom_name' => 'ملليلتر',
                'abbreviation' => 'ml',
                'uom_type' => 'VOLUME',
            ],
            [
                'uom_name' => 'لتر',
                'abbreviation' => 'L',
                'uom_type' => 'VOLUME',
            ],
            [
                'uom_name' => 'قطعة',
                'abbreviation' => 'pcs',
                'uom_type' => 'COUNT',
            ],
            [
                'uom_name' => 'كوب',
                'abbreviation' => 'cup',
                'uom_type' => 'COUNT',
            ],
        ];

        foreach ($units as $unit) {
            UnitOfMeasure::updateOrCreate(
                [
                    'company_id' => $companyId,
                    'abbreviation' => $unit['abbreviation'],
                ],
                [
                    'uom_name' => $unit['uom_name'],
                    'uom_type' => $unit['uom_type'],
                ]
            );
        }

        $this->command->info('تم تجهيز وحدات القياس بنجاح.');
    }
}
