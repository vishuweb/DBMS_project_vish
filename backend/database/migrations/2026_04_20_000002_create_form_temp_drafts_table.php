<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('form_temp_drafts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->onDelete('cascade');
            $table->enum('form_type', ['jnf', 'inf']);
            $table->unsignedTinyInteger('current_step')->default(0);
            $table->json('form_data')->nullable();
            $table->timestamp('last_saved_at')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'form_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('form_temp_drafts');
    }
};

