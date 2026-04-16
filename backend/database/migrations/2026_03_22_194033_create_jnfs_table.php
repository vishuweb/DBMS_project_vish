<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jnfs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->onDelete('cascade');

            $table->string('jnf_code')->unique();
            $table->string('recruitment_cycle');

            $table->string('designation');
            $table->string('department_function');

            $table->text('job_description')->nullable();
            $table->string('job_description_pdf_path')->nullable();
            $table->string('job_description_pdf_original_name')->nullable();

            $table->text('responsibilities')->nullable();
            $table->text('skills_required')->nullable();

            $table->string('location_type');
            $table->string('location_text')->nullable();

            $table->integer('min_recruits')->nullable();
            $table->integer('max_recruits')->nullable();
            $table->date('joining_date')->nullable();

            $table->string('currency_type');
            $table->string('salary_structure_pdf_path')->nullable();
            $table->string('salary_structure_pdf_original_name')->nullable();

            $table->boolean('bond_required')->default(false);
            $table->integer('bond_duration_months')->nullable();
            $table->text('bond_details')->nullable();
            $table->string('bond_structure_pdf_path')->nullable();
            $table->string('bond_structure_pdf_original_name')->nullable();

            $table->text('additional_details')->nullable();

            $table->string('status')->default('draft');
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('rejection_reason')->nullable();
            $table->text('admin_notes')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jnfs');
    }
};