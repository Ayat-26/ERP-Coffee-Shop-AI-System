<?php

namespace App\Services\Product;

use App\Models\DocumentSequence;
use DateTimeZone;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DocumentNumberService
{
    /**
     * توليد رقم مستند جديد للشركة.
     */
    public function generate(
        int $companyId,
        string $documentType,
        string $prefix
    ): string {
        return DB::transaction(function () use (
            $companyId,
            $documentType,
            $prefix
        ) {
            $timezone = DB::table('companies')
                ->where('company_id', $companyId)
                ->value('timezone_name');

            if (!$timezone) {
                throw new RuntimeException(
                    'لم يتم تحديد المنطقة الزمنية للشركة.'
                );
            }

            try {
                new DateTimeZone($timezone);
            } catch (\Throwable $exception) {
                throw new RuntimeException(
                    'المنطقة الزمنية للشركة غير صحيحة.'
                );
            }

            $year = now($timezone)->year;

            // إنشاء سجل التسلسل إذا لم يكن موجودًا.
            // القيد الفريد يمنع إنشاء سجلين لنفس الشركة والنوع والسنة.
            DB::table('document_sequences')->insertOrIgnore([
                'company_id' => $companyId,
                'document_type' => $documentType,
                'sequence_year' => $year,
                'prefix' => $prefix,
                'current_number' => 0,
                'padding_length' => 6,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // قفل سجل التسلسل لمنع تداخل عمليات التوليد.
            $sequence = DocumentSequence::query()
                ->where('company_id', $companyId)
                ->where('document_type', $documentType)
                ->where('sequence_year', $year)
                ->lockForUpdate()
                ->first();

            if (!$sequence) {
                throw new RuntimeException(
                    'تعذر العثور على سجل ترقيم المستند.'
                );
            }

            if ($sequence->prefix !== $prefix) {
                throw new RuntimeException(
                    'بادئة المستند لا تتطابق مع إعدادات التسلسل.'
                );
            }

            // زيادة الرقم وحفظه.
            $sequence->current_number++;
            $sequence->save();

            $number = str_pad(
                (string) $sequence->current_number,
                $sequence->padding_length,
                '0',
                STR_PAD_LEFT
            );

            return sprintf(
                '%s-%d-%s',
                $sequence->prefix,
                $year,
                $number
            );
        });
    }
}
