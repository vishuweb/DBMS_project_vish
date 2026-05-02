<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Jnf;
use App\Models\Inf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

/**
 * Admin-only controller for viewing and exporting audit logs.
 */
class AuditLogController extends Controller
{
    /**
     * GET /api/admin/audit-logs
     *
     * Paginated list of audit logs with optional filters:
     *   ?type=jnf|inf          — filter by form type
     *   ?id=123                — filter by form id (requires type)
     *   ?event=status_changed  — filter by event
     *   ?per_page=25           — pagination size
     */
    public function index(Request $request): JsonResponse
    {
        $query = AuditLog::query()->latest();

        if ($request->filled('type')) {
            $query->where('auditable_type', $request->input('type'));
        }

        if ($request->filled('id') && $request->filled('type')) {
            $query->where('auditable_id', (int) $request->input('id'));
        }

        if ($request->filled('event')) {
            $query->where('event', $request->input('event'));
        }

        $perPage = min((int) ($request->input('per_page', 25)), 100);

        return response()->json($query->paginate($perPage));
    }

    /**
     * GET /api/admin/audit-logs/export
     *
     * Download audit logs as a structured JSON file.
     *   ?type=jnf|inf  — filter by form type
     *   ?id=123        — filter by specific form (requires type)
     *   ?type=all      — export everything (default)
     */
    public function export(Request $request): JsonResponse
    {
        $query = AuditLog::query()->latest();

        $type = $request->input('type', 'all');
        $formId = $request->input('id');

        if ($type !== 'all') {
            $query->where('auditable_type', $type);

            if ($formId) {
                $query->where('auditable_id', (int) $formId);
            }
        }

        $logs = $query->get();

        // Resolve form codes for each log entry
        $formattedLogs = $logs->map(function ($log) {
            $formCode = $this->resolveFormCode($log->auditable_type, $log->auditable_id);

            return [
                'id'         => $log->id,
                'form_type'  => strtoupper($log->auditable_type),
                'form_id'    => $log->auditable_id,
                'form_code'  => $formCode,
                'event'      => $log->event,
                'changed_by' => [
                    'name'  => $log->user_name,
                    'role'  => $log->user_role,
                    'id'    => $log->user_id,
                ],
                'changes'    => $log->changes ?? [],
                'old_data'   => $log->old_data,
                'new_data'   => $log->new_data,
                'summary'    => $log->summary,
                'ip_address' => $log->ip_address,
                'timestamp'  => $log->created_at?->toIso8601String(),
            ];
        });

        $exportData = [
            'exported_at'   => now()->toIso8601String(),
            'exported_by'   => auth()->user()?->name ?? 'System',
            'filters'       => [
                'type' => $type,
                'id'   => $formId,
            ],
            'total_records' => $formattedLogs->count(),
            'audit_logs'    => $formattedLogs->values(),
        ];

        // Return as a downloadable JSON response
        $filename = 'audit_logs';
        if ($type !== 'all') {
            $filename .= '_' . $type;
        }
        if ($formId) {
            $filename .= '_' . $formId;
        }
        $filename .= '_' . now()->format('Y-m-d_His') . '.json';

        return response()->json($exportData)
            ->header('Content-Disposition', 'attachment; filename="' . $filename . '"');
    }

    /**
     * Resolve the JNF/INF code for display in exports.
     */
    private function resolveFormCode(string $type, int $id): ?string
    {
        try {
            if ($type === 'jnf') {
                return Jnf::where('id', $id)->value('jnf_code');
            }
            if ($type === 'inf') {
                return Inf::where('id', $id)->value('inf_code');
            }
        } catch (\Throwable $e) {
            Log::warning('Failed to resolve form code for audit export', [
                'type' => $type, 'id' => $id, 'error' => $e->getMessage(),
            ]);
        }

        return null;
    }
}
