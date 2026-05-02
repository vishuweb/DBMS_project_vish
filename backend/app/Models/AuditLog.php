<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * Unified audit log for tracking field-level changes on JNFs and INFs.
 * Each row stores a JSON diff of old vs new values plus metadata about who/when/why.
 */
class AuditLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'auditable_type',
        'auditable_id',
        'event',
        'user_id',
        'user_name',
        'user_role',
        'old_data',
        'new_data',
        'changes',
        'summary',
        'ip_address',
    ];

    protected $casts = [
        'old_data' => 'array',
        'new_data' => 'array',
        'changes'  => 'array',
    ];

    // ── Relationships ────────────────────────────────────────────────────────

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // ── Scopes ───────────────────────────────────────────────────────────────

    public function scopeForJnf($query, int $id)
    {
        return $query->where('auditable_type', 'jnf')->where('auditable_id', $id);
    }

    public function scopeForInf($query, int $id)
    {
        return $query->where('auditable_type', 'inf')->where('auditable_id', $id);
    }

    public function scopeByEvent($query, string $event)
    {
        return $query->where('event', $event);
    }

    public function scopeForType($query, string $type)
    {
        return $query->where('auditable_type', $type);
    }
}
