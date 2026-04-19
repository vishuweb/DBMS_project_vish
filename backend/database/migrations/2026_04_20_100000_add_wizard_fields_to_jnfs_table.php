<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('jnfs', function (Blueprint $table) {
            $table->unsignedTinyInteger('current_step')->default(0)->after('company_id');
            $table->json('wizard_form_data')->nullable()->after('current_step');
        });

        Schema::table('jnfs', function (Blueprint $table) {
            $table->string('jnf_code')->nullable()->change();
            $table->string('recruitment_cycle')->nullable()->change();
            $table->string('designation')->nullable()->change();
            $table->string('department_function')->nullable()->change();
            $table->string('location_type')->nullable()->change();
            $table->string('currency_type')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('jnfs', function (Blueprint $table) {
            $table->dropColumn(['current_step', 'wizard_form_data']);
        });

        Schema::table('jnfs', function (Blueprint $table) {
            $table->string('jnf_code')->nullable(false)->change();
            $table->string('recruitment_cycle')->nullable(false)->change();
            $table->string('designation')->nullable(false)->change();
            $table->string('department_function')->nullable(false)->change();
            $table->string('location_type')->nullable(false)->change();
            $table->string('currency_type')->nullable(false)->change();
        });
    }
};
