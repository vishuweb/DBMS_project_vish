<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alumni_applications', function (Blueprint $table) {
            $table->id();
            $table->string('email');
            $table->string('full_name');
            $table->string('phone_number', 64);
            $table->unsignedSmallInteger('year_of_completion');
            $table->string('programme', 255)->nullable();
            $table->string('programme_other', 255)->nullable();
            $table->string('department', 255)->nullable();
            $table->string('department_other', 255)->nullable();
            $table->string('branch', 255)->nullable();
            $table->string('branch_other', 255)->nullable();
            $table->text('current_job')->nullable();
            $table->string('organisation', 255)->nullable();
            $table->text('areas_of_interest')->nullable();
            $table->string('linkedin_url', 512)->nullable();
            $table->text('general_comments')->nullable();
            $table->string('status', 32)->default('submitted');
            $table->timestamps();

            $table->index('email');
            $table->index('status');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alumni_applications');
    }
};
