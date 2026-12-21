<?php

namespace App\Services\Inventory;

use App\Models\StockReservation;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Throwable;

class InventoryReservationService
{
    /**
     * حجز كمية من مادة خام للإنتاج.
     */
    public function reserve(
        int $warehouseId,
        int $ingredientId,
        string $quantity,
        ?string $sourceModule = null,
        ?string $sourceType = null,
        ?int $sourceId = null,
        ?string $expiresAt = null
    ): StockReservation {
        $this->validatePositiveId($warehouseId, 'المستودع');
        $this->validatePositiveId($ingredientId, 'المادة الخام');

        if ($sourceId !== null) {
            $this->validatePositiveId($sourceId, 'مرجع العملية');
        }

        $quantity = $this->validateQuantity($quantity);
        $expiration = $this->validateExpirationDate($expiresAt);

        return DB::transaction(function () use (
            $warehouseId,
            $ingredientId,
            $quantity,
            $sourceModule,
            $sourceType,
            $sourceId,
            $expiration
        ) {
            $balance = DB::table('erp.inventory_balances')
                ->where('warehouse_id', $warehouseId)
                ->where('ingredient_id', $ingredientId)
                ->lockForUpdate()
                ->first();

            if (!$balance) {
                throw new RuntimeException(
                    'لا يوجد رصيد مسجل لهذه المادة في المستودع المحدد.'
                );
            }

            $updated = DB::table('erp.inventory_balances')
                ->where(
                    'inventory_balance_id',
                    $balance->inventory_balance_id
                )
                ->whereRaw(
                    'quantity_on_hand - quantity_reserved >= CAST(? AS NUMERIC)',
                    [$quantity]
                )
                ->increment('quantity_reserved', $quantity);

            if ($updated !== 1) {
                throw new RuntimeException(
                    'الكمية المطلوبة أكبر من الكمية المتاحة للحجز.'
                );
            }

            return StockReservation::create([
                'warehouse_id' => $warehouseId,
                'ingredient_id' => $ingredientId,
                'quantity_reserved' => $quantity,
                'source_module' => $sourceModule,
                'source_type' => $sourceType,
                'source_id' => $sourceId,
                'status' => 'ACTIVE',
                'expires_at' => $expiration,
            ]);
        });
    }

    /**
     * تحرير حجز نشط وإعادة كميته إلى المتاح.
     */
    public function release(int $reservationId): StockReservation
    {
        $this->validatePositiveId($reservationId, 'رقم الحجز');

        return DB::transaction(function () use ($reservationId) {
            $reservation = $this->findActiveReservation($reservationId);

            $this->decreaseReservedQuantity($reservation);

            $reservation->status = 'RELEASED';
            $reservation->save();

            return $reservation->refresh();
        });
    }

    /**
     * استهلاك الحجز وتسجيل خروج المادة للإنتاج.
     */
    public function consume(
        int $reservationId,
        ?int $userId = null
    ): StockReservation {
        $this->validatePositiveId($reservationId, 'رقم الحجز');

        if ($userId !== null) {
            $this->validatePositiveId($userId, 'المستخدم');
        }

        return DB::transaction(function () use ($reservationId, $userId) {
            $reservation = $this->findActiveReservation($reservationId);

            if ($reservation->isExpired()) {
                throw new RuntimeException(
                    'انتهت صلاحية هذا الحجز.'
                );
            }

            // التحقق من رصيد الحجوزات وتحرير الكمية المحجوزة.
            $this->decreaseReservedQuantity($reservation);

            // تسجيل حركة خروج المادة الخام للإنتاج.
            app(InventoryService::class)->postStockMovement(
                (int) $reservation->warehouse_id,
                (int) $reservation->ingredient_id,
                'PRODUCTION_OUT',
                (string) $reservation->quantity_reserved,
                '0',
                $userId,
                $reservation->source_module,
                $reservation->source_type,
                $reservation->source_id,
                'reservation-consume-' . $reservation->reservation_id
            );

            // لا تصل العملية إلى هنا إلا بعد نجاح تسجيل الحركة.
            $reservation->status = 'CONSUMED';
            $reservation->save();

            return $reservation->refresh();
        });
    }

    /**
     * إنهاء الحجز بعد انتهاء صلاحيته.
     */
    public function expire(int $reservationId): StockReservation
    {
        $this->validatePositiveId($reservationId, 'رقم الحجز');

        return DB::transaction(function () use ($reservationId) {
            $reservation = $this->findActiveReservation($reservationId);

            if (!$reservation->isExpired()) {
                throw new RuntimeException(
                    'لم تنتهِ صلاحية هذا الحجز بعد.'
                );
            }

            $this->decreaseReservedQuantity($reservation);

            $reservation->status = 'EXPIRED';
            $reservation->save();

            return $reservation->refresh();
        });
    }

    /**
     * البحث عن حجز نشط مع قفل سجله.
     */
    private function findActiveReservation(
        int $reservationId
    ): StockReservation {
        $reservation = StockReservation::query()
            ->where('reservation_id', $reservationId)
            ->lockForUpdate()
            ->first();

        if (!$reservation) {
            throw new RuntimeException(
                'الحجز المطلوب غير موجود.'
            );
        }

        if (!$reservation->isActive()) {
            throw new RuntimeException(
                'الحجز المطلوب غير فعال.'
            );
        }

        return $reservation;
    }

    /**
     * تخفيض الكمية المحجوزة دون تعديل الكمية الفعلية.
     */
    private function decreaseReservedQuantity(
        StockReservation $reservation
    ): void {
        $balance = DB::table('erp.inventory_balances')
            ->where('warehouse_id', $reservation->warehouse_id)
            ->where('ingredient_id', $reservation->ingredient_id)
            ->lockForUpdate()
            ->first();

        if (!$balance) {
            throw new RuntimeException(
                'لم يتم العثور على رصيد المادة في المستودع.'
            );
        }

        $quantity = (string) $reservation->quantity_reserved;

        $updated = DB::table('erp.inventory_balances')
            ->where(
                'inventory_balance_id',
                $balance->inventory_balance_id
            )
            ->whereRaw(
                'quantity_reserved >= CAST(? AS NUMERIC)',
                [$quantity]
            )
            ->decrement('quantity_reserved', $quantity);

        if ($updated !== 1) {
            throw new RuntimeException(
                'تعذر تحرير الكمية بسبب عدم تطابق رصيد الحجوزات.'
            );
        }
    }

    /**
     * التحقق من أن المعرف عدد صحيح موجب.
     */
    private function validatePositiveId(
        int $id,
        string $field
    ): void {
        if ($id <= 0) {
            throw new RuntimeException(
                'قيمة ' . $field . ' غير صالحة.'
            );
        }
    }

    /**
     * التحقق من الكمية ودقتها بما يتوافق مع NUMERIC(18,4).
     */
    private function validateQuantity(string $quantity): string
    {
        $quantity = trim($quantity);

        if (!preg_match('/\A\d+(?:\.\d{1,4})?\z/', $quantity)) {
            throw new RuntimeException(
                'الكمية المدخلة غير صالحة أو تتجاوز أربع منازل عشرية.'
            );
        }

        $integerPart = explode('.', $quantity)[0];
        $significantInteger = ltrim($integerPart, '0');

        if (strlen($significantInteger) > 14) {
            throw new RuntimeException(
                'الكمية المدخلة تتجاوز الحد المسموح به.'
            );
        }

        $allDigits = str_replace('.', '', $quantity);

        if (trim($allDigits, '0') === '') {
            throw new RuntimeException(
                'يجب أن تكون الكمية أكبر من صفر.'
            );
        }

        return $quantity;
    }

    /**
     * التحقق من تاريخ انتهاء الحجز.
     */
    private function validateExpirationDate(
        ?string $expiresAt
    ): ?Carbon {
        if ($expiresAt === null || trim($expiresAt) === '') {
            return null;
        }

        try {
            $expiration = Carbon::parse($expiresAt);
        } catch (Throwable $exception) {
            throw new RuntimeException(
                'تاريخ انتهاء الحجز غير صالح.'
            );
        }

        if (!$expiration->isFuture()) {
            throw new RuntimeException(
                'يجب أن يكون تاريخ انتهاء الحجز في المستقبل.'
            );
        }

        return $expiration;
    }
}
