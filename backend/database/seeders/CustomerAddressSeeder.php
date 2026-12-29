<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Customer;
use App\Models\CustomerAddress;

class CustomerAddressSeeder extends Seeder
{
    public function run(): void
    {
        $addresses = [
            [
                'customer_no' => 'CUS-001',
                'label' => 'المنزل',
                'address_text' => 'شارع حدة، بالقرب من جولة الرويشان',
                'city' => 'صنعاء',
                'landmark' => 'بالقرب من جولة الرويشان',
                'is_default' => true,
            ],
            [
                'customer_no' => 'CUS-001',
                'label' => 'العمل',
                'address_text' => 'شارع الزبيري، أمام مبنى البريد',
                'city' => 'صنعاء',
                'landmark' => 'أمام مبنى البريد',
                'is_default' => false,
            ],
            [
                'customer_no' => 'CUS-002',
                'label' => 'المنزل',
                'address_text' => 'شارع الستين، بالقرب من جولة المصباحي',
                'city' => 'صنعاء',
                'landmark' => 'بالقرب من جولة المصباحي',
                'is_default' => true,
            ],
        ];

        foreach ($addresses as $data) {
            $customer = Customer::where(
                'customer_no',
                $data['customer_no']
            )->where('company_id', 1)->first();

            if (!$customer) {
                $this->command->warn(
                    "لم يتم العثور على العميل: {$data['customer_no']}"
                );

                continue;
            }

            $address = CustomerAddress::firstOrCreate(
                [
                    'customer_id' => $customer->customer_id,
                    'label' => $data['label'],
                ],
                [
                    'address_text' => $data['address_text'],
                    'city' => $data['city'],
                    'landmark' => $data['landmark'],
                    'is_default' => $data['is_default'],
                ]
            );

            $this->command->info(
                ($address->wasRecentlyCreated
                    ? 'تمت إضافة العنوان: '
                    : 'العنوان موجود مسبقاً: ')
                . $data['label']
                . ' - '
                . $customer->customer_no
            );
        }
    }
}
