<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Throwable;

class ProcessScheduledReportsCommand extends Command
{
    protected $signature = 'reports:process-scheduled
                            {--limit=50 : الحد الأقصى لعدد التقارير المعروضة}';

    protected $description = 'البحث عن التقارير المجدولة التي حان موعد تنفيذها';

    public function handle(): int
    {
        try {
            $limit = (int) $this->option('limit');

            // التحقق من الحد الأقصى للنتائج
            if ($limit < 1 || $limit > 1000) {
                $this->components->error(
                    'يجب أن يكون الحد الأقصى للنتائج بين 1 و1000.'
                );

                return self::FAILURE;
            }

            $this->components->info(
                'جارٍ فحص التقارير المجدولة...'
            );

            // الحصول على الوقت الحالي
            $now = now();

            // البحث عن التقارير النشطة التي حان موعد تنفيذها
            $query = DB::table('erp.scheduled_reports')
                ->select([
                    'scheduled_report_id',
                    'company_id',
                    'report_key',
                    'report_params',
                    'schedule_cron',
                    'format',
                    'next_run_at',
                ])
                ->where('is_active', true)
                ->whereNotNull('next_run_at')
                ->where('next_run_at', '<=', $now);

            // حساب إجمالي التقارير المستحقة
            $totalDue = (clone $query)->count();

            // جلب التقارير حسب أقرب موعد تنفيذ
            $reports = $query
                ->orderBy('next_run_at')
                ->limit($limit)
                ->get();

            $this->newLine();

            $this->components->info(
                'التقارير المستحقة للتنفيذ'
            );

            // عرض التقارير
            $this->table(
                [
                    'رقم التقرير',
                    'رقم الشركة',
                    'معرّف التقرير',
                    'صيغة الملف',
                    'موعد التنفيذ',
                ],
                $reports->map(function ($report) {
                    return [
                        $report->scheduled_report_id,
                        $report->company_id,
                        $report->report_key,
                        strtoupper($report->format),
                        $report->next_run_at,
                    ];
                })->toArray()
            );

            $this->newLine();

            // في حالة عدم وجود تقارير مستحقة
            if ($totalDue === 0) {
                $this->components->success(
                    'لا توجد تقارير مجدولة مستحقة للتنفيذ حاليًا.'
                );

                return self::SUCCESS;
            }

            // عرض عدد التقارير المستحقة
            $this->components->warn(
                "تم العثور على {$totalDue} تقريرًا مستحقًا للتنفيذ."
            );

            // توضيح عدد النتائج المعروضة
            if ($totalDue > $limit) {
                $this->line(
                    "تم عرض {$limit} تقرير من أصل {$totalDue} تقرير."
                );
            }

            $this->newLine();

            // توضيح أن الأمر لا ينفذ التقارير فعليًا
            $this->components->info(
                'تم الفحص بنجاح. لم يبدأ تنفيذ التقارير؛ هذا الأمر يعرض التقارير المستحقة فقط.'
            );

            return self::SUCCESS;

        } catch (Throwable $exception) {
            report($exception);

            $this->components->error(
                'حدث خطأ أثناء فحص التقارير المجدولة. يرجى مراجعة سجل الأخطاء.'
            );

            return self::FAILURE;
        }
    }
}
