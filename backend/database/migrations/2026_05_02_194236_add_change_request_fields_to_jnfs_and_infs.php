<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('jnfs', function (Blueprint $table) {
            $table->text('change_request_reason')->nullable()->after('rejection_reason');
            $table->timestamp('change_requested_at')->nullable()->after('change_request_reason');
        });

        Schema::table('infs', function (Blueprint $table) {
            $table->text('change_request_reason')->nullable()->after('rejection_reason');
            $table->timestamp('change_requested_at')->nullable()->after('change_request_reason');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jnfs', function (Blueprint $table) {
            $table->dropColumn(['change_request_reason', 'change_requested_at']);
        });

        Schema::table('infs', function (Blueprint $table) {
            $table->dropColumn(['change_request_reason', 'change_requested_at']);
        });
    }
};
