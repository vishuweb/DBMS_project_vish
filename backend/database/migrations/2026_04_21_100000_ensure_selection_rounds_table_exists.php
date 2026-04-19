<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Recreates selection_rounds when the DB was restored / drifted but migrations stayed "ran".
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('selection_rounds')) {
            return;
        }

        Schema::create('selection_rounds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('jnf_id')->constrained()->onDelete('cascade');
            $table->integer('round_order');
            $table->string('round_type');
            $table->string('mode')->nullable();
            $table->text('description')->nullable();
            $table->dateTime('tentative_date')->nullable();
            $table->integer('duration_minutes')->nullable();
            $table->boolean('is_elimination_round')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('selection_rounds');
    }
};
