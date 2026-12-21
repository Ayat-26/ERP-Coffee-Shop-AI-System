<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Throwable;

class GenerateReportsCommand extends Command
{
    protected $signature = 'reports:generate
                            {report_key? : معرّف التقرير}
                            {--company= : رقم الشركة}
                            {--format=csv : صيغة التقرير (csv, xlsx, pdf)}';

    protected $description = 'التحقق من طلبات إنشاء التقارير';

    public function handle(): int
    {
        try {
            // استقبال المدخلات
            $reportKey = $this->argument('report_key');
            $companyId = $this->option('company');
            $format = strtolower(
                (string) $this->option('format')
            );

            // التحقق من معرّف التقرير
            if (
                $reportKey !== null &&
                (
                    !is_string($reportKey) ||
                    !preg_match(
                        '/^[a-zA-Z0-9_.-]{1,100}$/',
                        $reportKey
                    )
                )
            ) {
                $this->components->error(
                    'معرّف التقرير غير صالح. يُسمح باستخدام الحروف والأرقام والنقطة والشرطة والشرطة السفلية فقط.'
                );

                return self::FAILURE;
            }

            // التحقق من رقم الشركة
            if (
                $companyId !== null &&
                (
                    !ctype_digit((string) $companyId) ||
                    (int) $companyId < 1
                )
            ) {
                $this->components->error(
                    'رقم الشركة يجب أن يكون عددًا صحيحًا موجبًا.'
                );

                return self::FAILURE;
            }

            // صيغ الملفات المدعومة
            $supportedFormats = [
                'csv',
                'xlsx',
                'pdf',
            ];

            // التحقق من صيغة التقرير
            if (!in_array($format, $supportedFormats, true)) {
                $this->components->error(
                    'صيغة التقرير غير مدعومة. الصيغ المتاحة هي: CSV وXLSX وPDF.'
                );

                return self::FAILURE;
            }

            $this->components->info(
                'جارٍ التحقق من طلب إنشاء التقرير...'
            );

            // في حالة عدم إدخال معرّف التقرير
            if ($reportKey === null) {
                $this->newLine();

                $this->components->info(
                    'أمر إنشاء التقارير جاهز للاستخدام.'
                );

                $this->line(
                    'يرجى إدخال معرّف التقرير للمتابعة.'
                );

                $this->newLine();

                $this->line(
                    'مثال على الاستخدام:'
                );

                $this->line(
                    'php artisan reports:generate low_inventory --company=1 --format=csv'
                );

                return self::SUCCESS;
            }

            // التحقق من وجود الشركة عند تحديدها
            if ($companyId !== null) {
                $companyExists = DB::table('erp.companies')
                    ->where(
                        'company_id',
                        (int) $companyId
                    )
                    ->exists();

                if (!$companyExists) {
                    $this->components->error(
                        'الشركة المحددة غير موجودة في قاعدة البيانات.'
                    );

                    return self::FAILURE;
                }
            }

            $this->newLine();

            $this->components->info(
                'تفاصيل طلب إنشاء التقرير'
            );

            // عرض تفاصيل الطلب
            $this->table(
                [
                    'البيان',
                    'القيمة',
                ],
                [
                    [
                        'معرّف التقرير',
                        $reportKey,
                    ],
                    [
                        'رقم الشركة',
                        $companyId ?? 'غير محدد',
                    ],
                    [
                        'صيغة الملف',
                        strtoupper($format),
                    ],
                ]
            );

            $this->newLine();

            // توضيح حالة خدمة إنشاء التقارير
            $this->components->warn(
                'خدمة إنشاء التقارير الفعلية غير مرتبطة بمصادر بيانات التقارير حتى الآن.'
            );

            $this->line(
                'تم التحقق من الطلب فقط. لم يتم إنشاء أي ملف أو تعديل أي سجل في قاعدة البيانات.'
            );

            return self::SUCCESS;

        } catch (Throwable $exception) {
            report($exception);

            $this->components->error(
                'حدث خطأ أثناء التحقق من طلب إنشاء التقرير. يرجى مراجعة سجل الأخطاء.'
            );

            return self::FAILURE;
        }
    }
}
