<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('companies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->onDelete('cascade');

            $table->string('company_name');
            $table->string('logo_path')->nullable();
            $table->string('website');
            $table->string('industry');
            $table->string('company_type');
            $table->text('about_company')->nullable();
            $table->text('headquarters_address');
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('country')->nullable();
            $table->string('postal_code')->nullable();
            $table->string('official_email');
            $table->string('official_phone');
            $table->string('company_file_path')->nullable();
            $table->string('company_file_original_name')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('companies');
    }
};