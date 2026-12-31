<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE erp.invoices
            ALTER COLUMN invoice_no DROP NOT NULL
        ");
    }

    public function down(): void
    {
        DB::statement("
            UPDATE erp.invoices
            SET invoice_no = 'INV-RESTORED-' || invoice_id
            WHERE invoice_no IS NULL
        ");

        DB::statement("
            ALTER TABLE erp.invoices
            ALTER COLUMN invoice_no SET NOT NULL
        ");
    }
};
