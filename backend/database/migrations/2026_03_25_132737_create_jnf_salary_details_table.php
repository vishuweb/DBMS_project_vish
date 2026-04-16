<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jnf_salary_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('jnf_allowed_program_id')
                ->unique()
                ->constrained('jnf_allowed_programs')
                ->onDelete('cascade');

            $table->decimal('ctc_per_annum', 12, 2)->nullable();
            $table->decimal('base_salary_per_annum', 12, 2)->nullable();
            $table->decimal('monthly_fixed_salary', 12, 2)->nullable();
            $table->decimal('one_time_bonus', 12, 2)->nullable();
            $table->decimal('retention_bonus', 12, 2)->nullable();
            $table->decimal('esops', 12, 2)->nullable();
            $table->decimal('stocks_options', 12, 2)->nullable();
            $table->text('salary_additional_info')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jnf_salary_details');
    }
};