<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jnf;
use App\Models\Inf;
use App\Models\AlumniApplication;
use App\Models\ApprovalHistory;
use App\Models\InfApprovalHistory;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /**
     * Get summary stats across all companies for JNFs and INFs.
     */
    public function stats(): JsonResponse
    {
        $jnfQuery = Jnf::query();
        $infQuery  = Inf::query();

        // NOTE: "pending" is treated as "submitted" (legacy status value)
        $jnfStats = [
            'total'     => (clone $jnfQuery)->count(),
            'draft'     => (clone $jnfQuery)->where('status', 'draft')->count(),
            'submitted' => (clone $jnfQuery)->whereIn('status', ['submitted', 'pending'])->count(),
            'approved'  => (clone $jnfQuery)->where('status', 'approved')->count(),
            'rejected'  => (clone $jnfQuery)->where('status', 'rejected')->count(),
            'reverted'  => (clone $jnfQuery)->where('status', 'reverted')->count(),
        ];

        $infStats = [
            'total'     => (clone $infQuery)->count(),
            'draft'     => (clone $infQuery)->where('status', 'draft')->count(),
            'submitted' => (clone $infQuery)->whereIn('status', ['submitted', 'pending'])->count(),
            'approved'  => (clone $infQuery)->where('status', 'approved')->count(),
            'rejected'  => (clone $infQuery)->where('status', 'rejected')->count(),
            'reverted'  => (clone $infQuery)->where('status', 'reverted')->count(),
        ];

        // Alumni stats - safe fallback if table doesn't exist yet
        $alumniStats = [
            'total'     => AlumniApplication::safeCount(),
            'submitted' => AlumniApplication::safeCount('submitted'),
        ];

        return response()->json([
            'jnf'    => $jnfStats,
            'inf'    => $infStats,
            'alumni' => $alumniStats,
        ]);
    }

    /**
     * Get all JNFs across all companies.
     * Normalises legacy "pending" status → "submitted" in the response.
     */
    public function jnfs(Request $request): JsonResponse
    {
        $jnfs = Jnf::with([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.salaryDetail',
            'selectionRounds',
            'attachments',
            'approvalHistory',
        ])->latest()->get();

        // Normalise "pending" → "submitted" for frontend display
        $jnfs->each(function ($jnf) {
            if ($jnf->status === 'pending') {
                $jnf->status = 'submitted';
            }
        });

        return response()->json([
            'data'  => $jnfs,
            'total' => $jnfs->count(),
        ]);
    }

    /**
     * Get all INFs across all companies.
     */
    public function infs(Request $request): JsonResponse
    {
        $infs = Inf::with([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms',
            'selectionRounds',
            'approvalHistory',
        ])->latest()->get();

        // Normalise "pending" → "submitted"
        $infs->each(function ($inf) {
            if ($inf->status === 'pending') {
                $inf->status = 'submitted';
            }
        });

        return response()->json([
            'data'  => $infs,
            'total' => $infs->count(),
        ]);
    }

    /**
     * Update JNF status and record history.
     */
    public function updateJnfStatus(Request $request, Jnf $jnf): JsonResponse
    {
        $validated = $request->validate([
            'status'           => 'required|in:approved,rejected,reverted',
            'admin_notes'      => 'nullable|string',
            'rejection_reason' => 'nullable|string',
        ]);

        $oldStatus = $jnf->status;
        $newStatus = $validated['status'];

        DB::beginTransaction();
        try {
            $jnf->update([
                'status'           => $newStatus,
                'admin_notes'      => $validated['admin_notes'] ?? null,
                'rejection_reason' => $validated['rejection_reason'] ?? null,
                'approved_at'      => $newStatus === 'approved' ? now() : null,
                'approved_by'      => auth()->id() ?? 1,
            ]);

            ApprovalHistory::create([
                'jnf_id'              => $jnf->id,
                'action_by_user_id'   => auth()->id() ?? 1,
                'old_status'          => $oldStatus,
                'new_status'          => $newStatus,
                'remarks'             => $validated['admin_notes'] ?? ($validated['rejection_reason'] ?? 'Status updated to ' . $newStatus),
                'action_at'           => now(),
            ]);

            DB::commit();

            return response()->json([
                'message' => 'JNF status updated successfully',
                'data'    => $jnf->refresh(),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to update status', 'details' => $e->getMessage()], 500);
        }
    }

    /**
     * Update INF status and record history.
     */
    public function updateInfStatus(Request $request, Inf $inf): JsonResponse
    {
        $validated = $request->validate([
            'status'           => 'required|in:approved,rejected,reverted',
            'admin_notes'      => 'nullable|string',
            'rejection_reason' => 'nullable|string',
        ]);

        $oldStatus = $inf->status;
        $newStatus = $validated['status'];

        DB::beginTransaction();
        try {
            $inf->update([
                'status'           => $newStatus,
                'admin_notes'      => $validated['admin_notes'] ?? null,
                'rejection_reason' => $validated['rejection_reason'] ?? null,
                'approved_at'      => $newStatus === 'approved' ? now() : null,
                'approved_by'      => auth()->id() ?? 1,
            ]);

            InfApprovalHistory::create([
                'inf_id'            => $inf->id,
                'action_by_user_id' => auth()->id() ?? 1,
                'old_status'        => $oldStatus,
                'new_status'        => $newStatus,
                'remarks'           => $validated['admin_notes'] ?? ($validated['rejection_reason'] ?? 'Status updated to ' . $newStatus),
                'action_at'         => now(),
            ]);

            DB::commit();

            return response()->json([
                'message' => 'INF status updated successfully',
                'data'    => $inf->refresh(),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to update status', 'details' => $e->getMessage()], 500);
        }
    }
}
