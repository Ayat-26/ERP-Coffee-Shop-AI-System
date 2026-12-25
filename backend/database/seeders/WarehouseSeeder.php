<?php

namespace Database\Seeders;

use App\Models\Warehouse;
use Illuminate\Database\Seeder;

class WarehouseSeeder extends Seeder
{
    public function run(): void
    {
        $warehouses = [
            // الفرع الرئيسي
            [
                'company_id' => 1,
                'branch_id' => 1,
                'warehouse_code' => 'WH-GEN-001',
                'warehouse_name' => 'المستودع العام',
                'warehouse_type' => 'GENERAL',
            ],
            [
                'company_id' => 1,
                'branch_id' => 1,
                'warehouse_code' => 'WH-KIT-001',
                'warehouse_name' => 'مستودع المطبخ',
                'warehouse_type' => 'KITCHEN',
            ],
            [
                'company_id' => 1,
                'branch_id' => 1,
                'warehouse_code' => 'WH-BAR-001',
                'warehouse_name' => 'مستودع البار',
                'warehouse_type' => 'BAR',
            ],
            [
                'company_id' => 1,
                'branch_id' => 1,
                'warehouse_code' => 'WH-CEN-001',
                'warehouse_name' => 'المستودع المركزي',
                'warehouse_type' => 'CENTRAL',
            ],
            [
                'company_id' => 1,
                'branch_id' => 1,
                'warehouse_code' => 'WH-DMG-001',
                'warehouse_name' => 'مستودع التالف',
                'warehouse_type' => 'DAMAGED',
            ],

            // فرع التحرير
            [
                'company_id' => 1,
                'branch_id' => 2,
                'warehouse_code' => 'WH-GEN-002',
                'warehouse_name' => 'المستودع العام',
                'warehouse_type' => 'GENERAL',
            ],
            [
                'company_id' => 1,
                'branch_id' => 2,
                'warehouse_code' => 'WH-KIT-002',
                'warehouse_name' => 'مستودع المطبخ',
                'warehouse_type' => 'KITCHEN',
            ],
            [
                'company_id' => 1,
                'branch_id' => 2,
                'warehouse_code' => 'WH-BAR-002',
                'warehouse_name' => 'مستودع البار',
                'warehouse_type' => 'BAR',
            ],
            [
                'company_id' => 1,
                'branch_id' => 2,
                'warehouse_code' => 'WH-CEN-002',
                'warehouse_name' => 'المستودع المركزي',
                'warehouse_type' => 'CENTRAL',
            ],
            [
                'company_id' => 1,
                'branch_id' => 2,
                'warehouse_code' => 'WH-DMG-002',
                'warehouse_name' => 'مستودع التالف',
                'warehouse_type' => 'DAMAGED',
            ],
        ];

        foreach ($warehouses as $warehouse) {
            Warehouse::firstOrCreate(
                [
                    'branch_id' => $warehouse['branch_id'],
                    'warehouse_code' => $warehouse['warehouse_code'],
                ],
                [
                    'company_id' => $warehouse['company_id'],
                    'warehouse_name' => $warehouse['warehouse_name'],
                    'warehouse_type' => $warehouse['warehouse_type'],
                    'is_active' => true,
                ]
            );
        }
    }
}
