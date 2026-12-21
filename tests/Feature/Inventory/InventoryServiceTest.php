<?php

namespace Tests\Feature\Inventory;

use App\Services\Inventory\InventoryService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Mockery;
use RuntimeException;
use Tests\TestCase;

class InventoryServiceTest extends TestCase
{
    public function test_it_rejects_invalid_transaction_type(): void
    {
        $service = new InventoryService();

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('نوع حركة المخزون غير صالح.');

        $service->postStockMovement(
            1,
            1,
            'INVALID_TYPE',
            '5'
        );
    }

    public function test_it_rejects_non_numeric_quantity(): void
    {
        $service = new InventoryService();

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('الكمية المدخلة غير صالحة.');

        $service->postStockMovement(
            1,
            1,
            'PURCHASE_IN',
            'abc'
        );
    }

    public function test_it_rejects_non_numeric_unit_cost(): void
    {
        $service = new InventoryService();

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('تكلفة الوحدة غير صالحة.');

        $service->postStockMovement(
            1,
            1,
            'PURCHASE_IN',
            '5',
            'abc'
        );
    }

    public function test_it_rejects_zero_quantity(): void
    {
        DB::shouldReceive('selectOne')
            ->once()
            ->andReturn((object) [
                'quantity_valid' => false,
                'cost_valid' => true,
            ]);

        $service = new InventoryService();

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('يجب أن تكون الكمية أكبر من صفر.');

        $service->postStockMovement(
            1,
            1,
            'PURCHASE_IN',
            '0'
        );
    }

    public function test_it_rejects_negative_quantity(): void
    {
        DB::shouldReceive('selectOne')
            ->once()
            ->andReturn((object) [
                'quantity_valid' => false,
                'cost_valid' => true,
            ]);

        $service = new InventoryService();

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('يجب أن تكون الكمية أكبر من صفر.');

        $service->postStockMovement(
            1,
            1,
            'PURCHASE_IN',
            '-5'
        );
    }

    public function test_it_rejects_negative_unit_cost(): void
    {
        DB::shouldReceive('selectOne')
            ->once()
            ->andReturn((object) [
                'quantity_valid' => true,
                'cost_valid' => false,
            ]);

        $service = new InventoryService();

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('تكلفة الوحدة لا يمكن أن تكون سالبة.');

        $service->postStockMovement(
            1,
            1,
            'PURCHASE_IN',
            '5',
            '-10'
        );
    }

    public function test_it_returns_transaction_id_on_success(): void
    {
        DB::shouldReceive('selectOne')
            ->twice()
            ->andReturn(
                (object) [
                    'quantity_valid' => true,
                    'cost_valid' => true,
                ],
                (object) [
                    'transaction_id' => 125,
                ]
            );

        $service = new InventoryService();

        $transactionId = $service->postStockMovement(
            1,
            2,
            'PURCHASE_IN',
            '5.0000',
            '10.500000'
        );

        $this->assertSame(125, $transactionId);
    }

    public function test_it_rejects_missing_transaction_id(): void
    {
        DB::shouldReceive('selectOne')
            ->twice()
            ->andReturn(
                (object) [
                    'quantity_valid' => true,
                    'cost_valid' => true,
                ],
                (object) [
                    'transaction_id' => null,
                ]
            );

        Log::shouldReceive('error')->once();

        $service = new InventoryService();

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('لم يتم إرجاع رقم حركة مخزون صالح.');

        $service->postStockMovement(
            1,
            2,
            'PURCHASE_IN',
            '5'
        );
    }

    public function test_it_wraps_database_errors(): void
    {
        DB::shouldReceive('selectOne')
            ->once()
            ->andThrow(new \Exception('Database error'));

        Log::shouldReceive('error')->once();

        $service = new InventoryService();

        try {
            $service->postStockMovement(
                1,
                2,
                'PURCHASE_IN',
                '5'
            );

            $this->fail('كان يجب أن تفشل عملية تسجيل الحركة.');
        } catch (RuntimeException $exception) {
            $this->assertSame(
                'تعذر تسجيل حركة المخزون. يرجى التحقق من البيانات والمحاولة مرة أخرى.',
                $exception->getMessage()
            );

            $this->assertInstanceOf(
                \Exception::class,
                $exception->getPrevious()
            );
        }
    }


public function test_it_rejects_zero_warehouse_id(): void
{
    DB::shouldReceive('selectOne')->never();

    $service = new InventoryService();

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'معرف المستودع أو المكوّن غير صالح.'
    );

    $service->postStockMovement(
        0,
        1,
        'PURCHASE_IN',
        '5'
    );
}

public function test_it_rejects_negative_ingredient_id(): void
{
    DB::shouldReceive('selectOne')->never();

    $service = new InventoryService();

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'معرف المستودع أو المكوّن غير صالح.'
    );

    $service->postStockMovement(
        1,
        -1,
        'PURCHASE_IN',
        '5'
    );
}

public function test_it_rejects_quantity_with_more_than_four_decimal_places(): void
{
    DB::shouldReceive('selectOne')->never();

    $service = new InventoryService();

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'الكمية لا يمكن أن تتجاوز أربع منازل عشرية.'
    );

    $service->postStockMovement(
        1,
        1,
        'PURCHASE_IN',
        '1.12345'
    );
}

public function test_it_rejects_cost_with_more_than_six_decimal_places(): void
{
    DB::shouldReceive('selectOne')->never();

    $service = new InventoryService();

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'تكلفة الوحدة لا يمكن أن تتجاوز ست منازل عشرية.'
    );

    $service->postStockMovement(
        1,
        1,
        'PURCHASE_IN',
        '5',
        '1.1234567'
    );
}

public function test_it_rejects_scientific_notation_quantity(): void
{
    DB::shouldReceive('selectOne')->never();

    $service = new InventoryService();

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'الكمية المدخلة غير صالحة.'
    );

    $service->postStockMovement(
        1,
        1,
        'PURCHASE_IN',
        '1e3'
    );
}

public function test_it_rejects_zero_transaction_id(): void
{
    DB::shouldReceive('selectOne')
        ->twice()
        ->andReturn(
            (object) [
                'quantity_valid' => true,
                'cost_valid' => true,
            ],
            (object) [
                'transaction_id' => 0,
            ]
        );

    Log::shouldReceive('error')->once();

    $service = new InventoryService();

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'لم يتم إرجاع رقم حركة مخزون صالح.'
    );

    $service->postStockMovement(
        1,
        1,
        'PURCHASE_IN',
        '5'
    );
}

}
