<?php

namespace Tests\Feature\Inventory;

use App\Models\StockReservation;
use App\Services\Inventory\InventoryReservationService;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Mockery;
use Tests\TestCase;

class ExpireStockReservationsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        DB::connection('sqlite')->statement(
            'ATTACH DATABASE ":memory:" AS erp'
        );

        Schema::connection('sqlite')->create(
            'erp.stock_reservations',
            function (Blueprint $table) {
                $table->bigIncrements('reservation_id');
                $table->string('status');
                $table->dateTime('expires_at')->nullable();
            }
        );
    }

    public function test_command_handles_empty_reservations(): void
    {
        $service = Mockery::mock(
            InventoryReservationService::class
        );

        $service->shouldNotReceive('expire');

        $this->app->instance(
            InventoryReservationService::class,
            $service
        );

        $this->artisan('inventory:expire-reservations')
            ->expectsOutput('بدء فحص الحجوزات المنتهية...')
            ->expectsOutput('عدد الحجوزات التي تمت معالجتها: 0')
            ->expectsOutput('انتهت عملية فحص الحجوزات.')
            ->assertExitCode(0);
    }

    public function test_command_expires_only_eligible_reservations(): void
    {
        // حجز انتهت صلاحيته
        DB::table('erp.stock_reservations')->insert([
            'reservation_id' => 1,
            'status' => 'ACTIVE',
            'expires_at' => now()->subMinute()->toDateTimeString(),
        ]);

        // حجز لم تنتهِ صلاحيته
        DB::table('erp.stock_reservations')->insert([
            'reservation_id' => 2,
            'status' => 'ACTIVE',
            'expires_at' => now()->addHour()->toDateTimeString(),
        ]);

        // حجز محرر مسبقًا
        DB::table('erp.stock_reservations')->insert([
            'reservation_id' => 3,
            'status' => 'RELEASED',
            'expires_at' => now()->subMinute()->toDateTimeString(),
        ]);

        $service = Mockery::mock(
            InventoryReservationService::class
        );

        $service->shouldReceive('expire')
            ->once()
            ->with(1)
            ->andReturn(new StockReservation());

        $this->app->instance(
            InventoryReservationService::class,
            $service
        );

        $this->artisan('inventory:expire-reservations')
            ->expectsOutput('بدء فحص الحجوزات المنتهية...')
            ->expectsOutput('تم إنهاء الحجز رقم: 1')
            ->expectsOutput('عدد الحجوزات التي تمت معالجتها: 1')
            ->expectsOutput('انتهت عملية فحص الحجوزات.')
            ->assertExitCode(0);
    }


public function test_command_continues_when_one_reservation_fails(): void
{
    // إضافة حجزين نشطين انتهت صلاحيتهما
    DB::table('erp.stock_reservations')->insert([
        [
            'reservation_id' => 1,
            'status' => 'ACTIVE',
            'expires_at' => now()->subMinute()->toDateTimeString(),
        ],
        [
            'reservation_id' => 2,
            'status' => 'ACTIVE',
            'expires_at' => now()->subMinute()->toDateTimeString(),
        ],
    ]);

    $service = Mockery::mock(
        InventoryReservationService::class
    );

    // الحجز الأول يفشل
    $service->shouldReceive('expire')
        ->once()
        ->with(1)
        ->andThrow(new \RuntimeException('خطأ تجريبي'));

    // الحجز الثاني ينجح رغم فشل الأول
    $service->shouldReceive('expire')
        ->once()
        ->with(2)
        ->andReturn(new StockReservation());

    $this->app->instance(
        InventoryReservationService::class,
        $service
    );

    $this->artisan('inventory:expire-reservations')
        ->expectsOutput('بدء فحص الحجوزات المنتهية...')
        ->expectsOutput('تعذر إنهاء الحجز رقم: 1')
        ->expectsOutput('تم إنهاء الحجز رقم: 2')
        ->expectsOutput('عدد الحجوزات التي تمت معالجتها: 1')
        ->expectsOutput('عدد الحجوزات التي فشلت معالجتها: 1')
        ->expectsOutput('انتهت عملية فحص الحجوزات.')
        ->assertExitCode(1);
}

}
