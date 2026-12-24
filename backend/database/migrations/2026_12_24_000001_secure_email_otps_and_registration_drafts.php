<?php

use App\Models\RegistrationDraft;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Codes last five minutes, so dropping the old ones only means asking again.
        DB::table('email_verification_otps')->delete();

        Schema::table('email_verification_otps', function (Blueprint $table) {
            $table->string('purpose', 32)->after('email');
            $table->string('proof_hash', 64)->nullable()->after('verified_at');
            $table->timestamp('proof_expires_at')->nullable()->after('proof_hash');
            $table->index(['email', 'purpose']);
        });

        // MariaDB and MySQL 5.7 reset a table's first required TIMESTAMP to the
        // current time on every update, which broke code expiry. DATETIME does not.
        Schema::table('email_verification_otps', function (Blueprint $table) {
            $table->dateTime('expires_at')->change();
        });
        Schema::table('terms_acceptances', function (Blueprint $table) {
            $table->dateTime('accepted_at')->change();
        });

        // Earlier versions saved the registration form with the password in it.
        DB::table('registration_drafts')->whereNotNull('form_data')->orderBy('id')->each(function ($draft) {
            $formData = json_decode($draft->form_data, true);
            DB::table('registration_drafts')->where('id', $draft->id)->update([
                'form_data' => json_encode(RegistrationDraft::withoutSecrets(is_array($formData) ? $formData : [])),
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('email_verification_otps', function (Blueprint $table) {
            $table->dropIndex(['email', 'purpose']);
            $table->dropColumn(['purpose', 'proof_hash', 'proof_expires_at']);
        });
    }
};
