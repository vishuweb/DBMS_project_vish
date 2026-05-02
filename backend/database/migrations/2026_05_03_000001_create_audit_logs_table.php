<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Unified audit log table for field-level change tracking on JNFs and INFs.
     * Stores both old and new data as JSON, plus a pre-computed diff array.
     */
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->string('auditable_type');                // 'jnf' or 'inf'
            $table->unsignedBigInteger('auditable_id');      // JNF or INF id
            $table->string('event');                         // 'created','updated','status_changed','change_requested','finalized'
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('user_name')->nullable();
            $table->string('user_role')->nullable();         // 'admin' or 'recruiter'
            $table->json('old_data')->nullable();            // snapshot of changed fields (old values)
            $table->json('new_data')->nullable();            // snapshot of changed fields (new values)
            $table->json('changes')->nullable();             // [{field, old, new}, ...] pre-computed diff
            $table->text('summary')->nullable();             // human-readable description
            $table->string('ip_address')->nullable();
            $table->timestamps();

            $table->index(['auditable_type', 'auditable_id'], 'audit_logs_auditable_index');
            $table->index('user_id');
            $table->index('event');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
