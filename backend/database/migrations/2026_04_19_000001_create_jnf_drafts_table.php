<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jnf_drafts', function (Blueprint $table) {
            $table->id();

            // One draft per company — enforced by unique constraint
            $table->foreignId('company_id')
                  ->unique()
                  ->constrained()
                  ->onDelete('cascade');

            // Which step (0–4) the user was on when they last saved
            $table->unsignedTinyInteger('current_step')->default(0);

            // The entire formData object from the frontend, stored as JSON
            // Flexible — holds whatever fields the tabs produce
            $table->json('form_data')->nullable();

            // Human-readable timestamp shown in the "Draft restored" banner
            $table->timestamp('last_saved_at')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jnf_drafts');
    }
};
