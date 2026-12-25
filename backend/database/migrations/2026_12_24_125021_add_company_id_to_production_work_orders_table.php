<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('production_work_orders', function (Blueprint $table) {
            $table->unsignedBigInteger('company_id');
        });

        Schema::table('production_work_orders', function (Blueprint $table) {
            $table->foreign('company_id')
                ->references('company_id')
                ->on('companies')
                ->restrictOnDelete();
        });

        Schema::table('production_work_orders', function (Blueprint $table) {
            $table->dropUnique('production_work_orders_work_order_no_key');

            $table->unique(
                ['company_id', 'work_order_no'],
                'production_work_orders_company_work_order_no_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::table('production_work_orders', function (Blueprint $table) {
            $table->dropUnique(
                'production_work_orders_company_work_order_no_unique'
            );

            $table->dropForeign(['company_id']);
        });

        Schema::table('production_work_orders', function (Blueprint $table) {
            $table->unique(
                'work_order_no',
                'production_work_orders_work_order_no_key'
            );

            $table->dropColumn('company_id');
        });
    }
};
