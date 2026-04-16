<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jnf_allowed_programs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('jnf_id')->constrained()->onDelete('cascade');
            $table->foreignId('program_department_map_id')->constrained('program_department_map')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jnf_allowed_programs');
    }
};