<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Customer;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        $customers = [
            [
                'company_id' => 1,
                'customer_no' => 'CUS-001',
                'full_name' => 'أحمد محمد علي',
                'phone' => '777123456',
                'email' => 'ahmed@example.com',
                'customer_type' => 'INDIVIDUAL',
                'tax_no' => null,
                'notes' => 'عميل تجريبي',
                'is_active' => true,
            ],
            [
                'company_id' => 1,
                'customer_no' => 'CUS-002',
                'full_name' => 'سارة عبدالله',
                'phone' => '777654321',
                'email' => 'sara@example.com',
                'customer_type' => 'INDIVIDUAL',
                'tax_no' => null,
                'notes' => null,
                'is_active' => true,
            ],
        ];

        foreach ($customers as $customer) {
            Customer::updateOrCreate(
                [
                    'company_id' => $customer['company_id'],
                    'customer_no' => $customer['customer_no'],
                ],
                $customer
            );
        }
    }
}
