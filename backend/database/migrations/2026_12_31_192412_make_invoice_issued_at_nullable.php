<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("
            ALTER TABLE erp.invoices
            ALTER COLUMN issued_at DROP NOT NULL,
            ALTER COLUMN issued_at DROP DEFAULT
        ");
    }

    public function down(): void
    {
        DB::statement("
            UPDATE erp.invoices
            SET issued_at = COALESCE(issued_at, created_at, NOW())
            WHERE issued_at IS NULL
        ");

        DB::statement("
            ALTER TABLE erp.invoices
            ALTER COLUMN issued_at SET DEFAULT NOW(),
            ALTER COLUMN issued_at SET NOT NULL
        ");
    }
};
