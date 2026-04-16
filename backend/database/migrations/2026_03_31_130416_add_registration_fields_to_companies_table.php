<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            $table->string('employee_count')->nullable()->after('website');
            $table->date('date_of_establishment')->nullable()->after('company_type');
            $table->string('annual_turnover')->nullable()->after('date_of_establishment');
            $table->string('linkedin_url')->nullable()->after('annual_turnover');
            $table->json('industry_tags')->nullable()->after('linkedin_url');
            $table->string('hq_country')->nullable()->after('industry_tags');
            $table->string('hq_city')->nullable()->after('hq_country');
            $table->text('nature_of_business')->nullable()->after('hq_city');
        });
    }

    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            $table->dropColumn([
                'employee_count',
                'date_of_establishment',
                'annual_turnover',
                'linkedin_url',
                'industry_tags',
                'hq_country',
                'hq_city',
                'nature_of_business',
            ]);
        });
    }
};