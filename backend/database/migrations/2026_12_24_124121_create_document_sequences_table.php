<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('document_sequences', function (Blueprint $table) {
            $table->bigIncrements('sequence_id');

            $table->unsignedBigInteger('company_id');

            $table->string('document_type', 50);

            $table->unsignedSmallInteger('sequence_year');

            $table->string('prefix', 20);

            $table->unsignedBigInteger('current_number')->default(0);

            $table->unsignedSmallInteger('padding_length')->default(6);

            $table->timestampsTz();

            $table->foreign('company_id')
                ->references('company_id')
                ->on('companies')
                ->restrictOnDelete();

            $table->unique(
                ['company_id', 'document_type', 'sequence_year'],
                'document_sequences_company_type_year_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_sequences');
    }
};
