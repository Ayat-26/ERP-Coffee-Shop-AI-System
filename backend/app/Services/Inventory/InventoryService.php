<?php

namespace App\Services\Inventory;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class InventoryService
{
    private const ALLOWED_TYPES = [
        'OPENING',
        'PURCHASE_IN',
        'SALE_OUT',
        'PRODUCTION_IN',
        'PRODUCTION_OUT',
        'WASTAGE_OUT',
        'ADJUSTMENT_IN',
        'ADJUSTMENT_OUT',
        'TRANSFER_IN',
        'TRANSFER_OUT',
        'RETURN_IN',
    ];

    /**
     * تسجيل حركة مخزون باستخدام دالة PostgreSQL المعتمدة.
     */
    public function postStockMovement(
        int $warehouseId,
        int $ingredientId,
        string $type,
        string $quantity,
        string $unitCostBase = '0',
        ?int $userId = null,
        ?string $sourceModule = null,
        ?string $sourceType = null,
        ?int $sourceId = null,
        ?string $idempotencyKey = null
    ): int {

        // التحقق من المعرفات
        if ($warehouseId <= 0 || $ingredientId <= 0) {
            throw new RuntimeException(
                'معرف المستودع أو المكوّن غير صالح.'
            );
        }

        if (($userId !== null && $userId <= 0) ||
            ($sourceId !== null && $sourceId <= 0)) {
            throw new RuntimeException(
                'أحد المعرفات الاختيارية غير صالح.'
            );
        }

        // التحقق من نوع الحركة
        if (!in_array($type, self::ALLOWED_TYPES, true)) {
            throw new RuntimeException(
                'نوع حركة المخزون غير صالح.'
            );
        }

        // التحقق من صيغة الكمية
        if (!$this->isValidDecimal($quantity)) {
            throw new RuntimeException(
                'الكمية المدخلة غير صالحة.'
            );
        }

        // التحقق من صيغة التكلفة
        if (!$this->isValidDecimal($unitCostBase)) {
            throw new RuntimeException(
                'تكلفة الوحدة غير صالحة.'
            );
        }

        // التحقق من دقة الكمية: 4 منازل عشرية
        if (!$this->hasAllowedScale($quantity, 4)) {
            throw new RuntimeException(
                'الكمية لا يمكن أن تتجاوز أربع منازل عشرية.'
            );
        }

        // التحقق من دقة التكلفة: 6 منازل عشرية
        if (!$this->hasAllowedScale($unitCostBase, 6)) {
            throw new RuntimeException(
                'تكلفة الوحدة لا يمكن أن تتجاوز ست منازل عشرية.'
            );
        }

        try {
            // التحقق من القيم باستخدام PostgreSQL NUMERIC
            $validation = DB::selectOne(
                'SELECT
                    CAST(? AS NUMERIC) > 0 AS quantity_valid,
                    CAST(? AS NUMERIC) >= 0 AS cost_valid',
                [
                    $quantity,
                    $unitCostBase,
                ]
            );

            $isQuantityValid = $validation && in_array(
                $validation->quantity_valid,
                [true, 1, '1', 't', 'true'],
                true
            );

            $isCostValid = $validation && in_array(
                $validation->cost_valid,
                [true, 1, '1', 't', 'true'],
                true
            );

            if (!$isQuantityValid) {
                throw new RuntimeException(
                    'يجب أن تكون الكمية أكبر من صفر.'
                );
            }

            if (!$isCostValid) {
                throw new RuntimeException(
                    'تكلفة الوحدة لا يمكن أن تكون سالبة.'
                );
            }

            // استدعاء دالة PostgreSQL المعتمدة
            $result = DB::selectOne(
                'SELECT erp.post_stock_movement(
                    ?::bigint,
                    ?::bigint,
                    ?::varchar,
                    ?::numeric,
                    ?::numeric,
                    ?::bigint,
                    ?::varchar,
                    ?::varchar,
                    ?::bigint,
                    ?::varchar
                ) AS transaction_id',
                [
                    $warehouseId,
                    $ingredientId,
                    $type,
                    $quantity,
                    $unitCostBase,
                    $userId,
                    $sourceModule,
                    $sourceType,
                    $sourceId,
                    $idempotencyKey,
                ]
            );

            // التحقق من رقم الحركة المُعاد
            $transactionId = $result->transaction_id ?? null;

            if (
                !is_numeric($transactionId) ||
                filter_var(
                    $transactionId,
                    FILTER_VALIDATE_INT
                ) === false ||
                (int) $transactionId <= 0
            ) {
                throw new RuntimeException(
                    'لم يتم إرجاع رقم حركة مخزون صالح.'
                );
            }

            return (int) $transactionId;

        } catch (Throwable $exception) {

            Log::error('فشل تسجيل حركة المخزون', [
                'warehouse_id' => $warehouseId,
                'ingredient_id' => $ingredientId,
                'transaction_type' => $type,
                'error' => $exception->getMessage(),
            ]);

            if ($exception instanceof RuntimeException) {
                throw $exception;
            }

            throw new RuntimeException(
                'تعذر تسجيل حركة المخزون. يرجى التحقق من البيانات والمحاولة مرة أخرى.',
                0,
                $exception
            );
        }
    }

    /**
     * التحقق من أن القيمة رقم عشري مكتوب بصيغة واضحة.
     */
    private function isValidDecimal(string $value): bool
    {
        return preg_match(
            '/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/D',
            $value
        ) === 1;
    }

    /**
     * التحقق من عدد المنازل العشرية المسموح بها.
     */
    private function hasAllowedScale(
        string $value,
        int $maximumScale
    ): bool {
        $parts = explode('.', $value, 2);

        $decimalPlaces = isset($parts[1])
            ? strlen($parts[1])
            : 0;

        return $decimalPlaces <= $maximumScale;
    }
}
