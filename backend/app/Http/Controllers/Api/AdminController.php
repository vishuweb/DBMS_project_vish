<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jnf;
use App\Models\Inf;
use App\Models\Company;
use App\Models\AlumniApplication;
use App\Models\ApprovalHistory;
use App\Models\InfApprovalHistory;
use App\Services\FormApprovalMailService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AdminController extends Controller
{
    public function __construct(
        private FormApprovalMailService $formApprovalMail
    ) {}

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
     * Get all registered companies with contacts.
     */
    public function companies(): JsonResponse
    {
        $companies = Company::with(['contacts', 'user'])
            ->latest()
            ->get()
            ->map(function ($company) {
                return [
                    'id'                     => $company->id,
                    'company_name'           => $company->company_name,
                    'website'                => $company->website,
                    'industry'               => $company->industry,
                    'company_type'           => $company->company_type,
                    'about_company'          => $company->about_company,
                    'headquarters_address'   => $company->headquarters_address,
                    'city'                   => $company->city,
                    'state'                  => $company->state,
                    'country'                => $company->country,
                    'postal_code'            => $company->postal_code,
                    'official_email'         => $company->official_email,
                    'official_phone'         => $company->official_phone,
                    'employee_count'         => $company->employee_count,
                    'date_of_establishment'  => $company->date_of_establishment,
                    'annual_turnover'        => $company->annual_turnover,
                    'linkedin_url'           => $company->linkedin_url,
                    'industry_tags'          => $company->industry_tags,
                    'hq_country'             => $company->hq_country,
                    'hq_city'                => $company->hq_city,
                    'nature_of_business'     => $company->nature_of_business,
                    'user_email'             => $company->user->email ?? null,
                    'contacts'               => $company->contacts->map(fn ($c) => [
                        'contact_name'  => $c->contact_name,
                        'designation'   => $c->designation,
                        'email'         => $c->email,
                        'phone'         => $c->phone,
                        'is_primary'    => $c->is_primary,
                    ]),
                    'created_at'             => $company->created_at,
                ];
            });

        return response()->json([
            'data'  => $companies,
            'total' => $companies->count(),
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

        if (in_array($validated['status'], ['rejected', 'reverted'], true)) {
            $fb = trim((string) ($validated['rejection_reason'] ?? ''));
            if ($fb === '') {
                return response()->json([
                    'message' => 'Feedback is required when rejecting or requesting changes.',
                ], 422);
            }
            $validated['rejection_reason'] = $fb;
        }

        $oldStatus = $jnf->status;
        $newStatus = $validated['status'];

        DB::beginTransaction();
        try {
            $jnf->update([
                'status'           => $newStatus,
                'admin_notes'      => $validated['admin_notes'] ?? null,
                'rejection_reason' => $validated['rejection_reason'] ?? null,
                'approved_at'      => $newStatus === 'approved' ? now() : null,
                'approved_by'      => $newStatus === 'approved' ? (auth()->id() ?? 1) : null,
                'recruiter_self_edit_consumed' => $newStatus === 'reverted' ? false : $jnf->recruiter_self_edit_consumed,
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

            if ($newStatus === 'approved' && $oldStatus !== 'approved') {
                try {
                    $this->formApprovalMail->notifyCompanyOfJnfApproval($jnf->fresh(['company.user']));
                } catch (\Throwable $e) {
                    Log::error('JNF approval email failed', [
                        'jnf_id' => $jnf->id,
                        'error'  => $e->getMessage(),
                    ]);
                }
            }

            if ($newStatus === 'reverted' && $oldStatus !== 'reverted') {
                try {
                    $this->formApprovalMail->notifyCompanyOfJnfChangesRequested(
                        $jnf->fresh(['company.user']),
                        (string) ($validated['rejection_reason'] ?? '')
                    );
                } catch (\Throwable $e) {
                    Log::error('JNF changes-requested email failed', [
                        'jnf_id' => $jnf->id,
                        'error'  => $e->getMessage(),
                    ]);
                }
            }

            if ($newStatus === 'rejected' && $oldStatus !== 'rejected') {
                try {
                    $this->formApprovalMail->notifyCompanyOfJnfRejection(
                        $jnf->fresh(['company.user']),
                        (string) ($validated['rejection_reason'] ?? '')
                    );
                } catch (\Throwable $e) {
                    Log::error('JNF rejection email failed', [
                        'jnf_id' => $jnf->id,
                        'error'  => $e->getMessage(),
                    ]);
                }
            }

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

        if (in_array($validated['status'], ['rejected', 'reverted'], true)) {
            $fb = trim((string) ($validated['rejection_reason'] ?? ''));
            if ($fb === '') {
                return response()->json([
                    'message' => 'Feedback is required when rejecting or requesting changes.',
                ], 422);
            }
            $validated['rejection_reason'] = $fb;
        }

        $oldStatus = $inf->status;
        $newStatus = $validated['status'];

        DB::beginTransaction();
        try {
            $inf->update([
                'status'           => $newStatus,
                'admin_notes'      => $validated['admin_notes'] ?? null,
                'rejection_reason' => $validated['rejection_reason'] ?? null,
                'approved_at'      => $newStatus === 'approved' ? now() : null,
                'approved_by'      => $newStatus === 'approved' ? (auth()->id() ?? 1) : null,
                'recruiter_self_edit_consumed' => $newStatus === 'reverted' ? false : $inf->recruiter_self_edit_consumed,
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

            if ($newStatus === 'approved' && $oldStatus !== 'approved') {
                try {
                    $this->formApprovalMail->notifyCompanyOfInfApproval($inf->fresh(['company.user']));
                } catch (\Throwable $e) {
                    Log::error('INF approval email failed', [
                        'inf_id' => $inf->id,
                        'error'  => $e->getMessage(),
                    ]);
                }
            }

            if ($newStatus === 'reverted' && $oldStatus !== 'reverted') {
                try {
                    $this->formApprovalMail->notifyCompanyOfInfChangesRequested(
                        $inf->fresh(['company.user']),
                        (string) ($validated['rejection_reason'] ?? '')
                    );
                } catch (\Throwable $e) {
                    Log::error('INF changes-requested email failed', [
                        'inf_id' => $inf->id,
                        'error'  => $e->getMessage(),
                    ]);
                }
            }

            if ($newStatus === 'rejected' && $oldStatus !== 'rejected') {
                try {
                    $this->formApprovalMail->notifyCompanyOfInfRejection(
                        $inf->fresh(['company.user']),
                        (string) ($validated['rejection_reason'] ?? '')
                    );
                } catch (\Throwable $e) {
                    Log::error('INF rejection email failed', [
                        'inf_id' => $inf->id,
                        'error'  => $e->getMessage(),
                    ]);
                }
            }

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
