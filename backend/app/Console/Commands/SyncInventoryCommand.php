<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Throwable;

class SyncInventoryCommand extends Command
{
    protected $signature = 'inventory:check
                            {--branch= : رقم الفرع}
                            {--warehouse= : رقم المستودع}
                            {--limit=50 : الحد الأقصى لعدد النتائج المعروضة}';

    protected $description = 'فحص مستويات المخزون وعرض تنبيهات انخفاض الكميات';

    public function handle(): int
    {
        try {
            $branchId = $this->option('branch');
            $warehouseId = $this->option('warehouse');
            $limit = (int) $this->option('limit');

            // التحقق من الحد الأقصى للنتائج
            if ($limit < 1 || $limit > 1000) {
                $this->components->error(
                    'يجب أن يكون الحد الأقصى للنتائج بين 1 و1000.'
                );

                return self::FAILURE;
            }

            // التحقق من رقم الفرع
            if (
                $branchId !== null &&
                (
                    !ctype_digit((string) $branchId) ||
                    (int) $branchId < 1
                )
            ) {
                $this->components->error(
                    'رقم الفرع يجب أن يكون عددًا صحيحًا موجبًا.'
                );

                return self::FAILURE;
            }

            // التحقق من رقم المستودع
            if (
                $warehouseId !== null &&
                (
                    !ctype_digit((string) $warehouseId) ||
                    (int) $warehouseId < 1
                )
            ) {
                $this->components->error(
                    'رقم المستودع يجب أن يكون عددًا صحيحًا موجبًا.'
                );

                return self::FAILURE;
            }

            $this->components->info(
                'جارٍ فحص مستويات المخزون...'
            );

            // قراءة بيانات المخزون المنخفض من View
            $query = DB::table('erp.v_low_inventory')
                ->select([
                    'branch_id',
                    'warehouse_id',
                    'warehouse_name',
                    'ingredient_id',
                    'ingredient_name',
                    'quantity_on_hand',
                    'minimum_quantity',
                ]);

            // تطبيق فلتر الفرع
            if ($branchId !== null) {
                $query->where('branch_id', (int) $branchId);
            }

            // تطبيق فلتر المستودع
            if ($warehouseId !== null) {
                $query->where('warehouse_id', (int) $warehouseId);
            }

            // حساب إجمالي التنبيهات
            $totalAlerts = (clone $query)->count();

            // جلب النتائج
            $items = $query
                ->orderBy('warehouse_name')
                ->orderBy('ingredient_name')
                ->limit($limit)
                ->get();

            $this->newLine();

            $this->components->info(
                'نتائج فحص المخزون'
            );

            // عرض النتائج في جدول
            $this->table(
                [
                    'رقم الفرع',
                    'المستودع',
                    'رقم المكون',
                    'المكون',
                    'الكمية المتوفرة',
                    'الحد الأدنى',
                ],
                $items->map(function ($item) {
                    return [
                        $item->branch_id,
                        $item->warehouse_name,
                        $item->ingredient_id,
                        $item->ingredient_name,
                        number_format(
                            (float) $item->quantity_on_hand,
                            2
                        ),
                        number_format(
                            (float) $item->minimum_quantity,
                            2
                        ),
                    ];
                })->toArray()
            );

            $this->newLine();

            // في حالة عدم وجود تنبيهات
            if ($totalAlerts === 0) {
                $this->components->success(
                    'لا توجد تنبيهات لانخفاض المخزون.'
                );

                return self::SUCCESS;
            }

            // عرض عدد التنبيهات
            $this->components->warn(
                "تم العثور على {$totalAlerts} تنبيهًا لانخفاض المخزون."
            );

            // توضيح عدد النتائج المعروضة
            if ($totalAlerts > $limit) {
                $this->line(
                    "تم عرض {$limit} نتيجة من أصل {$totalAlerts} نتيجة."
                );
            }

            return self::SUCCESS;

        } catch (Throwable $exception) {
            report($exception);

            $this->components->error(
                'حدث خطأ أثناء فحص المخزون. يرجى مراجعة سجل الأخطاء.'
            );

            return self::FAILURE;
        }
    }
}
