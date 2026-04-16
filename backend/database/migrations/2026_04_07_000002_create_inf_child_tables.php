<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // INF Eligibility Rules
        Schema::create('inf_eligibility_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inf_id')->unique()->constrained('infs')->onDelete('cascade');
            $table->decimal('min_cgpa', 5, 2)->nullable();
            $table->integer('max_backlogs_allowed')->nullable();
            $table->boolean('active_backlogs_allowed')->default(false);
            $table->decimal('min_class_10_percent', 5, 2)->nullable();
            $table->decimal('min_class_12_percent', 5, 2)->nullable();
            $table->text('additional_text')->nullable();
            $table->timestamps();
        });

        // INF Allowed Genders
        Schema::create('inf_allowed_genders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inf_id')->constrained('infs')->onDelete('cascade');
            $table->string('gender_code')->default('All');
            $table->timestamps();
        });

        // INF Allowed Programs
        Schema::create('inf_allowed_programs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inf_id')->constrained('infs')->onDelete('cascade');
            $table->unsignedBigInteger('program_department_map_id')->nullable();
            $table->string('display_name')->nullable();
            $table->timestamps();
        });

        // INF Stipend Details (per programme)
        Schema::create('inf_stipend_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inf_allowed_program_id')->constrained('inf_allowed_programs')->onDelete('cascade');
            $table->decimal('monthly_stipend', 12, 2)->nullable();
            $table->decimal('total_stipend', 12, 2)->nullable();
            $table->timestamps();
        });

        // INF Selection Rounds
        Schema::create('inf_selection_rounds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inf_id')->constrained('infs')->onDelete('cascade');
            $table->integer('round_order')->default(1);
            $table->string('round_type')->nullable();  // aptitude | technical | hr | coding | gd
            $table->string('mode')->nullable();         // online | offline | hybrid
            $table->integer('duration_minutes')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // INF Approval History
        Schema::create('inf_approval_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inf_id')->constrained('infs')->onDelete('cascade');
            $table->unsignedBigInteger('action_by_user_id')->nullable();
            $table->string('old_status')->nullable();
            $table->string('new_status')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamp('action_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inf_approval_histories');
        Schema::dropIfExists('inf_selection_rounds');
        Schema::dropIfExists('inf_stipend_details');
        Schema::dropIfExists('inf_allowed_programs');
        Schema::dropIfExists('inf_allowed_genders');
        Schema::dropIfExists('inf_eligibility_rules');
    }
};
