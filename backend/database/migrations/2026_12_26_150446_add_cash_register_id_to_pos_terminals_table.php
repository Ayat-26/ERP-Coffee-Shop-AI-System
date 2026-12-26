<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('erp.pos_terminals', function (Blueprint $table) {
            $table->unsignedBigInteger('cash_register_id')
                ->nullable()
                ->after('branch_id');

            $table->foreign('cash_register_id')
                ->references('cash_register_id')
                ->on('erp.cash_registers')
                ->restrictOnDelete();

            $table->index('cash_register_id');
        });

        // الحفاظ على ارتباط الجهاز الرئيسي بدرج الصندوق الحالي.
        DB::table('erp.pos_terminals')
            ->where('terminal_id', 1)
            ->where('company_id', 1)
            ->where('branch_id', 1)
            ->update([
                'cash_register_id' => 1,
            ]);
    }

    public function down(): void
    {
        Schema::table('erp.pos_terminals', function (Blueprint $table) {
            $table->dropForeign(['cash_register_id']);
            $table->dropIndex(['cash_register_id']);
            $table->dropColumn('cash_register_id');
        });
    }
};
