<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('infs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->onDelete('cascade');

            $table->string('inf_code')->unique();
            $table->string('recruitment_cycle')->nullable();

            // Internship profile
            $table->string('designation');                         // Internship Role / Title
            $table->string('department_function')->nullable();
            $table->string('internship_type')->default('Summer'); // Summer | Winter | Year-round
            $table->integer('duration_weeks')->nullable();         // Duration in weeks
            $table->date('start_date')->nullable();

            $table->text('job_description')->nullable();
            $table->string('job_description_pdf_path')->nullable();
            $table->string('job_description_pdf_original_name')->nullable();

            $table->text('responsibilities')->nullable();
            $table->text('skills_required')->nullable();

            $table->string('location_type')->nullable();           // in_office | remote | hybrid
            $table->string('location_text')->nullable();

            $table->integer('min_recruits')->nullable();
            $table->integer('max_recruits')->nullable();

            // Stipend
            $table->string('currency_type')->default('INR (₹)');
            $table->decimal('stipend_monthly', 12, 2)->nullable();
            $table->text('stipend_breakup')->nullable();

            // PPO (Pre-Placement Offer)
            $table->boolean('ppo_available')->default(false);
            $table->text('ppo_details')->nullable();
            $table->decimal('ppo_ctc', 12, 2)->nullable();

            $table->text('additional_details')->nullable();

            // Status workflow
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
        Schema::dropIfExists('infs');
    }
};
