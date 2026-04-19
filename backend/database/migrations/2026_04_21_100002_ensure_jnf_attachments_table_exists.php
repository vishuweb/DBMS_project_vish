<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Recreates jnf_attachments when the DB drifted but migrations stayed "ran".
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('jnf_attachments')) {
            return;
        }

        Schema::create('jnf_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('jnf_id')->constrained()->onDelete('cascade');
            $table->string('file_type');
            $table->string('original_name');
            $table->string('stored_name');
            $table->string('file_path');
            $table->string('mime_type')->nullable();
            $table->integer('file_size')->nullable();
            $table->dateTime('uploaded_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jnf_attachments');
    }
};
