<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoice_items', function (Blueprint $table) {
            $table->bigIncrements('invoice_item_id');

            $table->unsignedBigInteger('invoice_id');

            // مرجع اختياري لبند الطلب الأصلي.
            $table->unsignedBigInteger('order_item_id')->nullable();

            // نسخة ثابتة من بيانات المنتج وقت إصدار الفاتورة.
            $table->string('product_name_snapshot', 160);
            $table->string('variant_name_snapshot', 80);

            $table->decimal('quantity', 12, 3);

            $table->decimal('unit_price_tx', 18, 4);
            $table->decimal('discount_tx', 18, 4)->default(0);
            $table->decimal('tax_tx', 18, 4)->default(0);
            $table->decimal('line_total_tx', 18, 4);

            $table->decimal('unit_price_base', 18, 4);

            $table->text('notes')->nullable();

            $table->foreign('invoice_id')
                ->references('invoice_id')
                ->on('invoices')
                ->cascadeOnDelete();

            $table->foreign('order_item_id')
                ->references('order_item_id')
                ->on('order_items')
                ->nullOnDelete();

            $table->index('invoice_id');
            $table->index('order_item_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_items');
    }
};
