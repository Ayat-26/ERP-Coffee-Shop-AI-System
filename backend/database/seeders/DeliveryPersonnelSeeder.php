<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\DeliveryPersonnel;

class DeliveryPersonnelSeeder extends Seeder
{
    public function run(): void
    {
        $personnel = [
            [
                'company_id' => 1,
                'employee_id' => null,
                'full_name' => 'محمد أحمد علي',
                'phone' => '777111001',
                'vehicle_type' => 'MOTORCYCLE',
                'vehicle_plate' => 'DEL-001',
                'is_active' => true,
            ],
            [
                'company_id' => 1,
                'employee_id' => null,
                'full_name' => 'خالد عبدالله محمد',
                'phone' => '777111002',
                'vehicle_type' => 'CAR',
                'vehicle_plate' => 'DEL-002',
                'is_active' => true,
            ],
        ];

        foreach ($personnel as $data) {
            $person = DeliveryPersonnel::firstOrCreate(
                [
                    'company_id' => $data['company_id'],
                    'phone' => $data['phone'],
                ],
                $data
            );

            $this->command->info(
                ($person->wasRecentlyCreated ? 'تمت إضافة المندوب: ' : 'المندوب موجود مسبقاً: ')
                . $person->full_name
            );
        }
    }
}
