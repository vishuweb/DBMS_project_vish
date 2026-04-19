<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('jnfs', function (Blueprint $table) {
            $table->boolean('recruiter_self_edit_consumed')->default(false);
        });
        Schema::table('infs', function (Blueprint $table) {
            $table->boolean('recruiter_self_edit_consumed')->default(false);
        });

        // Already-submitted rows from before this feature: no one-time self-edit left
        DB::table('jnfs')->whereIn('status', ['submitted', 'pending'])->update(['recruiter_self_edit_consumed' => true]);
        DB::table('infs')->whereIn('status', ['submitted', 'pending'])->update(['recruiter_self_edit_consumed' => true]);
    }

    public function down(): void
    {
        Schema::table('jnfs', function (Blueprint $table) {
            $table->dropColumn('recruiter_self_edit_consumed');
        });
        Schema::table('infs', function (Blueprint $table) {
            $table->dropColumn('recruiter_self_edit_consumed');
        });
    }
};
