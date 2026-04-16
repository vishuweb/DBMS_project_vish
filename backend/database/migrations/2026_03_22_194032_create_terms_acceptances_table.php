<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('terms_acceptances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->onDelete('cascade');
            $table->foreignId('accepted_by_user_id')->constrained('users')->onDelete('cascade');

            $table->string('terms_version');
            $table->timestamp('accepted_at');
            $table->string('ip_address')->nullable();
            $table->longText('checkbox_payload_json');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('terms_acceptances');
    }
};