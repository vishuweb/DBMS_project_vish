<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreJnfRequest;
use App\Http\Requests\UpdateJnfRequest;
use Illuminate\Http\Request;
use App\Models\Company;
use App\Models\Jnf;
use App\Models\EligibilityRule;
use App\Models\JnfAllowedGender;
use App\Models\JnfAllowedProgram;
use App\Models\JnfSalaryDetail;
use App\Models\SelectionRound;
use App\Models\ApprovalHistory;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\FormApprovalMailService;
use App\Services\GlobalMailService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class JnfController extends Controller
{
    /** Fields only an admin may change via update(). */
    private const ADMIN_ONLY_FIELDS = ['company_id', 'status', 'submitted_at', 'approved_at', 'rejection_reason', 'recruiter_self_edit_consumed'];

    public function __construct(
        private AuditLogService $auditLog,
        private FormApprovalMailService $formApprovalMail
    ) {}
    /**
     * Next available JNF-{YEAR}-{seq} code. Uses max existing seq for the year, then increments until unique.
     * Pass $ignoreJnfId when updating a row that may already hold a placeholder code.
     */
    protected function nextUniqueJnfCode(?int $ignoreJnfId = null): string
    {
        $year = date('Y');
        $prefix = 'JNF-'.$year.'-';

        $codes = Jnf::query()
            ->whereNotNull('jnf_code')
            ->where('jnf_code', 'like', $prefix.'%')
            ->pluck('jnf_code');

        $maxSeq = 0;
        foreach ($codes as $code) {
            if (preg_match('/^JNF-\d{4}-(\d{3})$/', (string) $code, $m)) {
                $maxSeq = max($maxSeq, (int) $m[1]);
            }
        }

        $seq = $maxSeq + 1;
        $candidate = sprintf('JNF-%s-%03d', $year, $seq);
        while (Jnf::where('jnf_code', $candidate)
            ->when($ignoreJnfId, fn ($q) => $q->where('id', '!=', $ignoreJnfId))
            ->exists()) {
            $seq++;
            $candidate = sprintf('JNF-%s-%03d', $year, $seq);
        }

        return $candidate;
    }

    public function index(Request $request): JsonResponse
    {
        $query = Jnf::with('company')->latest();

        $user = $request->user();
        if (!$user->isAdmin()) {
            $query->where('company_id', $user->company?->id);
        }

        return response()->json($query->get());
    }

    public function store(StoreJnfRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        if (!$user->isAdmin()) {
            $validated['company_id'] = $user->company?->id;
        }

        // Auto-generate JNF code if not provided (must be globally unique)
        if (empty($validated['jnf_code'])) {
            $validated['jnf_code'] = $this->nextUniqueJnfCode();
        }

        // Set default status
        $validated['status']       = $validated['status'] ?? 'submitted';
        $validated['submitted_at'] = $validated['submitted_at'] ?? now();

        DB::beginTransaction();
        try {
            $jnf = Jnf::create($validated);

            $this->createJnfChildRecords($jnf, $request);
            $this->createInitialApprovalHistory($jnf);

            // Audit log: record creation
            $this->auditLog->logCreation('jnf', $jnf, $request->user());

            DB::commit();

            $jnf->refresh();
            $mailSent = $this->sendJnfSubmittedConfirmationMail($jnf);

            return response()->json([
                'message'   => 'JNF created successfully',
                'data'      => $jnf,
                'mail_sent' => $mailSent,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            \Illuminate\Support\Facades\Log::error('JNF Creation Failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to create JNF',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function show(Request $request, Jnf $jnf): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && (int) $jnf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        // Lightweight payload for multi-step wizard resume — avoids eager-loading
        // child tables that may be missing in partially migrated databases.
        if ($request->boolean('wizard')) {
            $jnf->load('company');

            return response()->json($jnf);
        }

        $jnf->load([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.salaryDetail',
            'allowedPrograms.programDepartmentMap',
            'selectionRounds',
            'attachments',
            'approvalHistory.actionBy',
        ]);

        return response()->json($jnf);
    }

    public function update(UpdateJnfRequest $request, Jnf $jnf): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && (int) $jnf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $data = $request->validated();
        if (!$user->isAdmin()) {
            // Ownership and workflow state are admin-controlled.
            $data = Arr::except($data, self::ADMIN_ONLY_FIELDS);
        }

        $jnf->update($data);

        return response()->json([
            'message' => 'JNF updated successfully',
            'data'    => $jnf,
        ]);
    }

    /**
     * Turn a draft JNF into a submitted one (same payload as POST /jnfs).
     * POST /api/jnfs/{jnf}/finalize
     */
    public function finalize(StoreJnfRequest $request, Jnf $jnf): JsonResponse
    {
        $isAdmin = auth()->user() && auth()->user()->role === 'admin';
        if (!$isAdmin && (int) $jnf->company_id !== (int) auth()->user()->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $canFinalize = match (true) {
            $isAdmin => true,
            $jnf->status === 'draft' => true,
            $jnf->status === 'reverted' => true,
            default => false,
        };

        if (! $canFinalize) {
            return response()->json([
                'message' => 'This JNF cannot be edited or submitted. It may already have used the allowed revision, or is not in an editable state.',
            ], 422);
        }

        $prevStatus = $jnf->status;

        // Capture the original data BEFORE update for audit diff
        $originalData = $jnf->getAttributes();

        $validated = $request->validated();
        if (!$isAdmin) {
            // A recruiter can't move a form to another company by changing company_id.
            $validated['company_id'] = $jnf->company_id;
        }

        if (empty($validated['jnf_code'])) {
            $validated['jnf_code'] = $jnf->jnf_code ?: $this->nextUniqueJnfCode($jnf->id);
        }

        $validated['status'] = 'submitted';
        $validated['submitted_at'] = now();
        $snapshot = $request->input('wizard_form_data');
        $validated['wizard_form_data'] = is_array($snapshot) ? $snapshot : $jnf->wizard_form_data;
        $validated['current_step'] = 4;
        if ($prevStatus === 'reverted') {
            $validated['rejection_reason'] = null;
        }

        if ($prevStatus === 'draft') {
            $validated['recruiter_self_edit_consumed'] = false;
        } elseif ($prevStatus === 'submitted') {
            $validated['recruiter_self_edit_consumed'] = true;
        } elseif ($prevStatus === 'reverted') {
            $validated['recruiter_self_edit_consumed'] = true;
        }

        DB::beginTransaction();
        try {
            $this->deleteJnfChildRecords($jnf);

            $jnf->update($validated);
            $jnf->refresh();

            $this->createJnfChildRecords($jnf, $request);

            $remarks = match ($prevStatus) {
                'reverted' => 'JNF resubmitted after CDC feedback',
                'submitted' => 'JNF revised by recruiter (one allowed edit after initial submit)',
                default => 'JNF submitted for review',
            };

            ApprovalHistory::create([
                'jnf_id'            => $jnf->id,
                'action_by_user_id' => $this->resolveActionByUserIdForJnf($jnf),
                'old_status'        => $prevStatus,
                'new_status'        => 'submitted',
                'remarks'           => $remarks,
                'action_at'         => now(),
            ]);

            // Audit log: record the finalize with before/after diff
            $auditChanges = $this->auditLog->logFinalize(
                'jnf', $jnf, $originalData, $jnf->getAttributes(),
                auth()->user(), $prevStatus
            );

            DB::commit();

            $fresh = $jnf->fresh()->load(['company']);
            $mailSent = false;
            if (in_array($prevStatus, ['draft', 'reverted'], true)) {
                $mailSent = $this->sendJnfSubmittedConfirmationMail($fresh);
            }

            // Audit change notification email — after commit
            try {
                $diffChanges = $this->auditLog->computeDiff($originalData, $jnf->getAttributes());
                $this->formApprovalMail->notifyChangeEvent(
                    'jnf', $fresh, 'Form ' . ucfirst($remarks),
                    $diffChanges, auth()->user()
                );
            } catch (\Throwable $e) {
                Log::error('JNF finalize audit email failed', ['error' => $e->getMessage()]);
            }

            return response()->json([
                'message'   => 'JNF submitted successfully',
                'data'      => $fresh,
                'mail_sent' => $mailSent,
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            \Illuminate\Support\Facades\Log::error('JNF Finalize Failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to submit JNF',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a company-owned JNF (draft, submitted, or rejected — not approved).
     * DELETE /api/jnfs/{jnf}?company_id=
     */
    public function destroy(Request $request, Jnf $jnf): JsonResponse
    {
        $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $jnf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if ($jnf->status !== 'draft') {
            return response()->json([
                'message' => 'Only draft JNFs can be deleted.',
            ], 422);
        }

        DB::beginTransaction();
        try {
            $this->deleteJnfChildRecords($jnf);
            $jnf->approvalHistory()->delete();
            if (Schema::hasTable('jnf_attachments')) {
                $jnf->attachments()->delete();
            }
            $jnf->delete();

            DB::commit();

            return response()->json(['message' => 'JNF deleted successfully.'], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('JNF Delete Failed: '.$e->getMessage());

            return response()->json([
                'message' => 'Failed to delete JNF',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/jnfs/{jnf}/request-changes
     */
    public function requestChanges(Request $request, Jnf $jnf): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        $isAdmin = auth()->user() && auth()->user()->isAdmin();
        if (!$isAdmin && (int) $jnf->company_id !== (int) auth()->user()->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if (!in_array($jnf->status, ['submitted', 'pending', 'approved'], true)) {
            return response()->json(['message' => 'Only submitted or approved JNFs can request changes.'], 422);
        }

        $oldStatus = $jnf->status;

        DB::beginTransaction();
        try {
            $jnf->update([
                'status' => 'change_requested',
                'change_request_reason' => $request->input('reason'),
                'change_requested_at' => now(),
            ]);

            ApprovalHistory::create([
                'jnf_id' => $jnf->id,
                'action_by_user_id' => $this->resolveActionByUserIdForJnf($jnf),
                'old_status' => $oldStatus,
                'new_status' => 'change_requested',
                'remarks' => 'Recruiter requested changes: ' . $request->input('reason'),
                'action_at' => now(),
            ]);

            // Audit log: record the change request
            $this->auditLog->logChangeRequest(
                'jnf', $jnf, 'change_requested',
                auth()->user(), $request->input('reason')
            );

            DB::commit();

            // Audit change notification email — after commit
            try {
                $this->formApprovalMail->notifyChangeEvent(
                    'jnf', $jnf->fresh(['company.user']),
                    'Change Request Submitted',
                    [['field' => 'status', 'old' => $oldStatus, 'new' => 'change_requested']],
                    auth()->user()
                );
            } catch (\Throwable $e) {
                Log::error('JNF change request email failed', ['error' => $e->getMessage()]);
            }

            return response()->json([
                'message' => 'Change request submitted successfully.',
                'data' => $jnf->refresh(),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('JNF Change Request Failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to submit change request',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Sends confirmation to the company's official_email (see Profile).
     */
    protected function sendJnfSubmittedConfirmationMail(Jnf $jnf): bool
    {
        try {
            $company = Company::find($jnf->company_id);
            $to = $company?->official_email;
            if (! $to || ! filter_var($to, FILTER_VALIDATE_EMAIL)) {
                Log::info('JNF confirmation mail skipped: invalid or missing official_email for company '.$jnf->company_id);

                return false;
            }

            $code = $jnf->jnf_code ?? ('#'.$jnf->id);
            $designation = $jnf->designation ?? 'your opening';

            app(GlobalMailService::class)->send(
                $to,
                "JNF submitted — {$code}",
                "Dear recruiter,\n\n".
                "This confirms that your Job Notification Form ({$code}) for «{$designation}» was submitted successfully to the CDC, IIT (ISM) Dhanbad.\n\n".
                "The placement team will review your form and respond within 2–3 working days.\n\n".
                "— CDC Portal, IIT (ISM) Dhanbad\n"
            );

            return true;
        } catch (\Throwable $e) {
            Log::warning('JNF confirmation mail failed: '.$e->getMessage());

            return false;
        }
    }

    protected function deleteJnfChildRecords(Jnf $jnf): void
    {
        $jnf->load(['eligibilityRule', 'allowedPrograms.salaryDetail']);

        if ($jnf->eligibilityRule) {
            $jnf->eligibilityRule->delete();
        }

        foreach ($jnf->allowedPrograms as $prog) {
            if ($prog->salaryDetail) {
                $prog->salaryDetail->delete();
            }
            $prog->delete();
        }

        $jnf->allowedGenders()->delete();
        $jnf->selectionRounds()->delete();
    }

    protected function createJnfChildRecords(Jnf $jnf, Request $request): void
    {
        $eligibility = $request->input('eligibility');
        if (is_array($eligibility)) {
            EligibilityRule::create(array_merge(
                $eligibility,
                ['jnf_id' => $jnf->id]
            ));
        }

        $allowedGenders = $request->input('allowed_genders');
        if (is_array($allowedGenders)) {
            foreach ($allowedGenders as $gender) {
                JnfAllowedGender::create([
                    'jnf_id'      => $jnf->id,
                    'gender_code' => is_array($gender) ? ($gender['gender_code'] ?? 'All') : $gender,
                ]);
            }
        }

        $allowedPrograms = $request->input('allowed_programs');
        if (is_array($allowedPrograms)) {
            foreach ($allowedPrograms as $prog) {
                if (! is_array($prog)) {
                    continue;
                }
                $mapId = $prog['program_department_map_id'] ?? null;
                if (! $mapId) {
                    continue;
                }

                $programRow = JnfAllowedProgram::create([
                    'jnf_id'                    => $jnf->id,
                    'program_department_map_id' => $mapId,
                ]);

                if (! empty($prog['salary']) && is_array($prog['salary'])) {
                    JnfSalaryDetail::create(array_merge(
                        $prog['salary'],
                        ['jnf_allowed_program_id' => $programRow->id]
                    ));
                }
            }
        }

        $selectionRounds = $request->input('selection_rounds');
        if (is_array($selectionRounds)) {
            foreach ($selectionRounds as $idx => $round) {
                if (! is_array($round)) {
                    continue;
                }
                SelectionRound::create(array_merge($round, [
                    'jnf_id'      => $jnf->id,
                    'round_order' => $idx + 1,
                ]));
            }
        }
    }

    protected function createInitialApprovalHistory(Jnf $jnf): void
    {
        ApprovalHistory::create([
            'jnf_id'            => $jnf->id,
            'action_by_user_id' => $this->resolveActionByUserIdForJnf($jnf),
            'old_status'        => null,
            'new_status'        => 'submitted',
            'remarks'           => 'JNF submitted for review',
            'action_at'         => now(),
        ]);
    }

    /**
     * API routes are not token-authenticated; use the company owner's user id for FK to users.
     */
    protected function resolveActionByUserIdForJnf(Jnf $jnf): int
    {
        $fromCompany = Company::whereKey($jnf->company_id)->value('user_id');
        if ($fromCompany && User::whereKey($fromCompany)->exists()) {
            return (int) $fromCompany;
        }

        $authId = auth()->id();
        if ($authId && User::whereKey($authId)->exists()) {
            return (int) $authId;
        }

        $first = User::query()->orderBy('id')->value('id');
        if ($first) {
            return (int) $first;
        }

        throw new \RuntimeException('Cannot record approval history: no matching user in database.');
    }
}