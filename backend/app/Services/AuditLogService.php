<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

/**
 * Centralized service for recording field-level audit logs.
 *
 * Usage:
 *   app(AuditLogService::class)->logStatusChange('jnf', $jnf, 'submitted', 'approved', $user, 'Approved by CDC');
 */
class AuditLogService
{
    /**
     * Fields to ignore when computing diffs (too noisy or internal).
     */
    private const IGNORED_FIELDS = [
        'updated_at',
        'created_at',
        'wizard_form_data',
        'current_step',
        'password',
        'remember_token',
    ];

    // ── Public API ───────────────────────────────────────────────────────────

    /**
     * Log the initial creation of a JNF/INF.
     */
    public function logCreation(string $type, Model $record, ?User $user = null): ?AuditLog
    {
        return $this->createLog($type, $record, 'created', null, $record->toArray(), [], 'Form created', $user);
    }

    /**
     * Log a field-level update (e.g. finalize/resubmit).
     * Pass the original attributes BEFORE the update, and newData AFTER.
     */
    public function logUpdate(string $type, Model $record, array $originalData, array $newData, ?User $user = null, ?string $context = null): ?AuditLog
    {
        $changes = $this->computeDiff($originalData, $newData);
        if (empty($changes)) {
            return null; // nothing changed — skip
        }

        $summary = $context ?? $this->buildSummary($changes);

        return $this->createLog($type, $record, 'updated', $originalData, $newData, $changes, $summary, $user);
    }

    /**
     * Log a status transition (approval flow).
     */
    public function logStatusChange(string $type, Model $record, string $oldStatus, string $newStatus, ?User $user = null, ?string $remarks = null): ?AuditLog
    {
        $changes = [
            ['field' => 'status', 'old' => $oldStatus, 'new' => $newStatus],
        ];

        $summary = $remarks ?? "Status changed from {$oldStatus} to {$newStatus}";

        return $this->createLog(
            $type,
            $record,
            'status_changed',
            ['status' => $oldStatus],
            ['status' => $newStatus],
            $changes,
            $summary,
            $user
        );
    }

    /**
     * Log a change request submission or resolution.
     */
    public function logChangeRequest(string $type, Model $record, string $event, ?User $user = null, ?string $reason = null): ?AuditLog
    {
        $summary = match ($event) {
            'change_requested' => 'Recruiter requested changes: ' . ($reason ?? ''),
            'change_approved'  => 'Admin approved the change request',
            'change_denied'    => 'Admin denied the change request',
            default            => $event,
        };

        return $this->createLog(
            $type,
            $record,
            $event,
            null,
            null,
            [],
            $summary,
            $user
        );
    }

    /**
     * Log a finalize/resubmit event with before/after diff.
     */
    public function logFinalize(string $type, Model $record, array $originalData, array $newData, ?User $user = null, string $prevStatus = 'draft'): ?AuditLog
    {
        $changes = $this->computeDiff($originalData, $newData);

        $summary = match ($prevStatus) {
            'reverted'  => 'Form resubmitted after CDC feedback',
            'submitted' => 'Form revised by recruiter',
            default     => 'Form submitted for review',
        };

        return $this->createLog($type, $record, 'finalized', $originalData, $newData, $changes, $summary, $user);
    }

    // ── Internals ────────────────────────────────────────────────────────────

    /**
     * Compute a structured diff between old and new attribute arrays.
     * Returns array of {field, old, new} for each changed field.
     */
    public function computeDiff(array $old, array $new): array
    {
        $changes = [];
        $allKeys = array_unique(array_merge(array_keys($old), array_keys($new)));

        foreach ($allKeys as $key) {
            if (in_array($key, self::IGNORED_FIELDS, true)) {
                continue;
            }

            $oldVal = $old[$key] ?? null;
            $newVal = $new[$key] ?? null;

            // Skip if both are arrays (nested relations, too noisy)
            if (is_array($oldVal) && is_array($newVal)) {
                continue;
            }

            // Normalise for comparison
            $oldStr = is_null($oldVal) ? null : (string) $oldVal;
            $newStr = is_null($newVal) ? null : (string) $newVal;

            if ($oldStr !== $newStr) {
                $changes[] = [
                    'field' => $key,
                    'old'   => $oldVal,
                    'new'   => $newVal,
                ];
            }
        }

        return $changes;
    }

    /**
     * Build a human-readable summary from a changes array.
     */
    private function buildSummary(array $changes): string
    {
        if (empty($changes)) {
            return 'No changes detected';
        }

        $fields = array_map(fn($c) => $c['field'], $changes);

        if (count($fields) <= 3) {
            return 'Updated: ' . implode(', ', $fields);
        }

        return 'Updated ' . count($fields) . ' fields: ' . implode(', ', array_slice($fields, 0, 3)) . '…';
    }

    /**
     * Persist an audit log entry.
     */
    private function createLog(
        string  $type,
        Model   $record,
        string  $event,
        ?array  $oldData,
        ?array  $newData,
        array   $changes,
        string  $summary,
        ?User   $user
    ): ?AuditLog {
        try {
            return AuditLog::create([
                'auditable_type' => $type,
                'auditable_id'   => $record->getKey(),
                'event'          => $event,
                'user_id'        => $user?->id,
                'user_name'      => $user?->name ?? 'System',
                'user_role'      => $user?->role ?? 'system',
                'old_data'       => $oldData,
                'new_data'       => $newData,
                'changes'        => $changes,
                'summary'        => $summary,
                'ip_address'     => request()?->ip(),
            ]);
        } catch (\Throwable $e) {
            Log::error('Audit log creation failed', [
                'type'  => $type,
                'id'    => $record->getKey(),
                'event' => $event,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }
}
