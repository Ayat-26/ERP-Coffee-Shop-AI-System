<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\StockReservation;
use App\Services\Inventory\InventoryReservationService;
use Illuminate\Support\Facades\Log;
use Throwable;

class ExpireStockReservations extends Command
{
    
    protected $signature = 'inventory:expire-reservations';

    
    protected $description = 'معالجة الحجوزات المنتهية وتحرير الكميات المحجوزة';

    
    public function handle(
        InventoryReservationService $reservationService
    ): int {

        $this->info('بدء فحص الحجوزات المنتهية...');

        $processed = 0;
        $failed = 0;

        StockReservation::query()
            ->where('status', 'ACTIVE')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->orderBy('reservation_id')
            ->chunkById(
                100,
                function ($reservations) use (
                    $reservationService,
                    &$processed,
                    &$failed
                ) {

                    foreach ($reservations as $reservation) {

                        try {
                            $reservationService->expire(
                                (int) $reservation->reservation_id
                            );

                            $processed++;

                            $this->line(
                                "تم إنهاء الحجز رقم: {$reservation->reservation_id}"
                            );

                        } catch (Throwable $exception) {

                            $failed++;

                            Log::error(
                                'فشل إنهاء حجز المخزون المنتهي',
                                [
                                    'reservation_id' => $reservation->reservation_id,
                                    'error' => $exception->getMessage(),
                                ]
                            );

                            $this->error(
                                "تعذر إنهاء الحجز رقم: {$reservation->reservation_id}"
                            );
                        }
                    }
                },
                'reservation_id'
            );

        $this->newLine();

        $this->info("عدد الحجوزات التي تمت معالجتها: {$processed}");

        if ($failed > 0) {
            $this->warn("عدد الحجوزات التي فشلت معالجتها: {$failed}");
        }

        $this->info('انتهت عملية فحص الحجوزات.');

        return $failed > 0
            ? self::FAILURE
            : self::SUCCESS;
    }
}
