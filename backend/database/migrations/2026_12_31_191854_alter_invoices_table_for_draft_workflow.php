<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE erp.invoices
            DROP CONSTRAINT invoices_status_check
        ");

        DB::statement("
            ALTER TABLE erp.invoices
            ADD CONSTRAINT invoices_status_check
            CHECK (
                status IN (
                    'DRAFT',
                    'ISSUED',
                    'PAID',
                    'PART_PAID',
                    'VOID',
                    'REFUNDED'
                )
            )
        ");

        Schema::table('erp.invoices', function (Blueprint $table) {
            $table->timestampTz('created_at')
                ->useCurrent();

            $table->timestampTz('updated_at')
                ->useCurrent();
        });
    }

    public function down(): void
    {
        DB::statement("
            ALTER TABLE erp.invoices
            DROP CONSTRAINT invoices_status_check
        ");

        DB::statement("
            ALTER TABLE erp.invoices
            ADD CONSTRAINT invoices_status_check
            CHECK (
                status IN (
                    'ISSUED',
                    'PAID',
                    'PART_PAID',
                    'VOID',
                    'REFUNDED'
                )
            )
        ");

        Schema::table('erp.invoices', function (Blueprint $table) {
            $table->dropColumn([
                'created_at',
                'updated_at',
            ]);
        });
    }
};
