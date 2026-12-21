<?php

namespace Tests\Feature\Inventory;

use App\Models\StockReservation;
use App\Services\Inventory\InventoryReservationService;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;
use Tests\TestCase;
use Throwable;
use App\Services\Inventory\InventoryService;
use Mockery;

class InventoryReservationServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // إنشاء قاعدة SQLite مؤقتة للاختبارات
        DB::connection('sqlite')->statement(
            'ATTACH DATABASE ":memory:" AS erp'
        );

        // جدول أرصدة المخزون التجريبي
        Schema::connection('sqlite')->create(
            'erp.inventory_balances',
            function (Blueprint $table) {
                $table->bigIncrements('inventory_balance_id');
                $table->unsignedBigInteger('warehouse_id');
                $table->unsignedBigInteger('ingredient_id');
                $table->decimal('quantity_on_hand', 18, 4);
                $table->decimal('quantity_reserved', 18, 4);
            }
        );

        // جدول الحجوزات التجريبي
      Schema::connection('sqlite')->create(
    'erp.stock_reservations',
    function (Blueprint $table) {
        $table->bigIncrements('reservation_id');
        $table->unsignedBigInteger('warehouse_id');
        $table->unsignedBigInteger('ingredient_id');
        $table->decimal('quantity_reserved', 18, 4);
        $table->string('source_module')->nullable();
        $table->string('source_type')->nullable();
        $table->unsignedBigInteger('source_id')->nullable();
        $table->string('status')->default('ACTIVE');
        $table->dateTime('expires_at')->nullable();
        $table->dateTime('created_at')->useCurrent();
    }
);

        // بيانات اختبار فقط
        DB::table('erp.inventory_balances')->insert([
            'inventory_balance_id' => 1,
            'warehouse_id' => 1,
            'ingredient_id' => 1,
            'quantity_on_hand' => 10,
            'quantity_reserved' => 3,
        ]);

        DB::table('erp.stock_reservations')->insert([
            'reservation_id' => 1,
            'warehouse_id' => 1,
            'ingredient_id' => 1,
            'quantity_reserved' => 3,
            'status' => 'ACTIVE',
            'expires_at' => now()->subMinute()->toDateTimeString(),
        ]);
    }

    public function test_expire_releases_reserved_quantity_and_updates_status(): void
    {
        $service = app(InventoryReservationService::class);

        $reservation = $service->expire(1);

        $balance = DB::table('erp.inventory_balances')
            ->where('inventory_balance_id', 1)
            ->first();

        $this->assertSame('EXPIRED', $reservation->status);
        $this->assertEquals(0, (float) $balance->quantity_reserved);
        $this->assertEquals(10, (float) $balance->quantity_on_hand);
    }

    public function test_expire_cannot_release_same_reservation_twice(): void
    {
        $service = app(InventoryReservationService::class);

        $service->expire(1);

        try {
            $service->expire(1);
            $this->fail('كان يجب رفض إنهاء الحجز مرة أخرى.');
        } catch (RuntimeException $exception) {
            $this->assertSame(
                'الحجز المطلوب غير فعال.',
                $exception->getMessage()
            );
        }

        $balance = DB::table('erp.inventory_balances')
            ->where('inventory_balance_id', 1)
            ->first();

        $this->assertEquals(0, (float) $balance->quantity_reserved);
    }

    public function test_expire_rejects_reservation_that_has_not_expired(): void
    {
        DB::table('erp.stock_reservations')
            ->where('reservation_id', 1)
            ->update([
                'expires_at' => now()->addHour()->toDateTimeString(),
            ]);

        $service = app(InventoryReservationService::class);

        try {
            $service->expire(1);
            $this->fail('كان يجب رفض إنهاء الحجز قبل انتهاء صلاحيته.');
        } catch (RuntimeException $exception) {
            $this->assertSame(
                'لم تنتهِ صلاحية هذا الحجز بعد.',
                $exception->getMessage()
            );
        }

        $balance = DB::table('erp.inventory_balances')
            ->where('inventory_balance_id', 1)
            ->first();

        $this->assertSame(
            'ACTIVE',
            DB::table('erp.stock_reservations')
                ->where('reservation_id', 1)
                ->value('status')
        );

        $this->assertEquals(3, (float) $balance->quantity_reserved);
    }

    public function test_expire_rolls_back_balance_when_status_update_fails(): void
    {
        // محاكاة فشل تحديث حالة الحجز بعد تحرير الكمية
        DB::connection('sqlite')->statement("
            CREATE TRIGGER erp.fail_reservation_status_update
            BEFORE UPDATE OF status ON stock_reservations
            BEGIN
                SELECT RAISE(ABORT, 'Simulated status update failure');
            END;
        ");

        $service = app(InventoryReservationService::class);

        $exception = null;

        try {
            $service->expire(1);
        } catch (Throwable $error) {
            $exception = $error;
        }

        $this->assertNotNull(
            $exception,
            'كان يجب أن تفشل عملية تحديث حالة الحجز.'
        );

        // التأكد من التراجع عن تخفيض الكمية
        $balance = DB::table('erp.inventory_balances')
            ->where('inventory_balance_id', 1)
            ->first();

        $this->assertEquals(3, (float) $balance->quantity_reserved);

        // التأكد من بقاء الحجز نشطًا
        $this->assertSame(
            'ACTIVE',
            DB::table('erp.stock_reservations')
                ->where('reservation_id', 1)
                ->value('status')
        );
    }


public function test_reserve_creates_active_reservation_and_updates_reserved_quantity(): void
{
    $service = app(InventoryReservationService::class);

    $reservation = $service->reserve(
        1,
        1,
        '2.5000',
        'PRODUCTION',
        'ORDER',
        100
    );

    $balance = DB::table('erp.inventory_balances')
        ->where('inventory_balance_id', 1)
        ->first();

    $this->assertSame('ACTIVE', $reservation->status);
    $this->assertSame(1, (int) $reservation->warehouse_id);
    $this->assertSame(1, (int) $reservation->ingredient_id);
    $this->assertEquals(2.5, (float) $reservation->quantity_reserved);
    $this->assertEquals(5.5, (float) $balance->quantity_reserved);
    $this->assertEquals(10, (float) $balance->quantity_on_hand);
}

public function test_reserve_rejects_zero_quantity(): void
{
    $service = app(InventoryReservationService::class);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage('يجب أن تكون الكمية أكبر من صفر.');

    $service->reserve(1, 1, '0');
}

public function test_reserve_rejects_negative_quantity(): void
{
    $service = app(InventoryReservationService::class);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'الكمية المدخلة غير صالحة أو تتجاوز أربع منازل عشرية.'
    );

    $service->reserve(1, 1, '-2');
}

public function test_reserve_rejects_quantity_with_more_than_four_decimal_places(): void
{
    $service = app(InventoryReservationService::class);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'الكمية المدخلة غير صالحة أو تتجاوز أربع منازل عشرية.'
    );

    $service->reserve(1, 1, '1.12345');
}

public function test_reserve_rejects_scientific_notation(): void
{
    $service = app(InventoryReservationService::class);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'الكمية المدخلة غير صالحة أو تتجاوز أربع منازل عشرية.'
    );

    $service->reserve(1, 1, '1e2');
}

public function test_reserve_rejects_zero_warehouse_id(): void
{
    $service = app(InventoryReservationService::class);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage('قيمة المستودع غير صالحة.');

    $service->reserve(0, 1, '1');
}

public function test_reserve_rejects_zero_ingredient_id(): void
{
    $service = app(InventoryReservationService::class);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage('قيمة المادة الخام غير صالحة.');

    $service->reserve(1, 0, '1');
}

public function test_reserve_rejects_quantity_greater_than_available_quantity(): void
{
    $service = app(InventoryReservationService::class);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage(
        'الكمية المطلوبة أكبر من الكمية المتاحة للحجز.'
    );

    $service->reserve(1, 1, '8');
}


public function test_release_returns_reserved_quantity_and_updates_status(): void
{
    $service = app(InventoryReservationService::class);

    $reservation = $service->release(1);

    $balance = DB::table('erp.inventory_balances')
        ->where('inventory_balance_id', 1)
        ->first();

    $this->assertSame('RELEASED', $reservation->status);
    $this->assertEquals(0, (float) $balance->quantity_reserved);
    $this->assertEquals(10, (float) $balance->quantity_on_hand);
}

public function test_release_cannot_release_same_reservation_twice(): void
{
    $service = app(InventoryReservationService::class);

    $service->release(1);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage('الحجز المطلوب غير فعال.');

    $service->release(1);
}


public function test_consume_releases_reserved_quantity_and_posts_production_movement(): void
{
    $inventoryService = Mockery::mock(InventoryService::class);

    $inventoryService->shouldReceive('postStockMovement')
        ->once()
        ->with(
            1,
            1,
            'PRODUCTION_OUT',
            '3.0000',
            '0',
            5,
            null,
            null,
            null,
            'reservation-consume-1'
        )
        ->andReturn(125);

    $this->app->instance(InventoryService::class, $inventoryService);

    DB::table('erp.stock_reservations')
        ->where('reservation_id', 1)
        ->update([
            'expires_at' => now()->addHour()->toDateTimeString(),
        ]);

    $reservation = app(InventoryReservationService::class)
        ->consume(1, 5);

    $balance = DB::table('erp.inventory_balances')
        ->where('inventory_balance_id', 1)
        ->first();

    $this->assertSame('CONSUMED', $reservation->status);
    $this->assertEquals(0, (float) $balance->quantity_reserved);
    $this->assertEquals(10, (float) $balance->quantity_on_hand);
}



public function test_consume_rolls_back_reserved_quantity_when_stock_movement_fails(): void
{
    $inventoryService = Mockery::mock(InventoryService::class);

    $inventoryService->shouldReceive('postStockMovement')
        ->once()
        ->andThrow(new RuntimeException('فشل تسجيل حركة الإنتاج.'));

    $this->app->instance(InventoryService::class, $inventoryService);

    DB::table('erp.stock_reservations')
        ->where('reservation_id', 1)
        ->update([
            'expires_at' => now()->addHour()->toDateTimeString(),
        ]);

    try {
        app(InventoryReservationService::class)->consume(1, 5);

        $this->fail('كان يجب أن تفشل عملية استهلاك الحجز.');
    } catch (RuntimeException $exception) {
        $this->assertSame(
            'فشل تسجيل حركة الإنتاج.',
            $exception->getMessage()
        );
    }

    $balance = DB::table('erp.inventory_balances')
        ->where('inventory_balance_id', 1)
        ->first();

    $status = DB::table('erp.stock_reservations')
        ->where('reservation_id', 1)
        ->value('status');

    $this->assertEquals(3, (float) $balance->quantity_reserved);
    $this->assertEquals(10, (float) $balance->quantity_on_hand);
    $this->assertSame('ACTIVE', $status);
}



public function test_consume_cannot_consume_same_reservation_twice(): void
{
    $inventoryService = Mockery::mock(InventoryService::class);

    $inventoryService->shouldReceive('postStockMovement')
        ->once()
        ->andReturn(125);

    $this->app->instance(InventoryService::class, $inventoryService);

    DB::table('erp.stock_reservations')
        ->where('reservation_id', 1)
        ->update([
            'expires_at' => now()->addHour()->toDateTimeString(),
        ]);

    $service = app(InventoryReservationService::class);

    $service->consume(1, 5);

    $this->expectException(RuntimeException::class);
    $this->expectExceptionMessage('الحجز المطلوب غير فعال.');

    $service->consume(1, 5);
}


}
