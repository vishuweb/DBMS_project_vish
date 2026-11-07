<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInfRequest;
use App\Models\Company;
use App\Models\Inf;
use App\Models\InfAllowedGender;
use App\Models\InfAllowedProgram;
use App\Models\InfApprovalHistory;
use App\Models\InfEligibilityRule;
use App\Models\InfSelectionRound;
use App\Models\InfStipendDetail;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\FormApprovalMailService;
use App\Services\GlobalMailService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class InfController extends Controller
{
    /** Fields only an admin may change via update(). */
    private const ADMIN_ONLY_FIELDS = ['company_id', 'status', 'submitted_at', 'approved_at', 'rejection_reason', 'recruiter_self_edit_consumed'];

    public function __construct(
        private AuditLogService $auditLog,
        private FormApprovalMailService $formApprovalMail
    ) {}
    /**
     * Next available INF-{YEAR}-{seq} code (globally unique for the year).
     */
    protected function nextUniqueInfCode(?int $ignoreInfId = null): string
    {
        $year = date('Y');
        $prefix = 'INF-'.$year.'-';

        $codes = Inf::query()
            ->whereNotNull('inf_code')
            ->where('inf_code', 'like', $prefix.'%')
            ->pluck('inf_code');

        $maxSeq = 0;
        foreach ($codes as $code) {
            if (preg_match('/^INF-\d{4}-(\d{3})$/', (string) $code, $m)) {
                $maxSeq = max($maxSeq, (int) $m[1]);
            }
        }

        $seq = $maxSeq + 1;
        $candidate = sprintf('INF-%s-%03d', $year, $seq);
        while (Inf::where('inf_code', $candidate)
            ->when($ignoreInfId, fn ($q) => $q->where('id', '!=', $ignoreInfId))
            ->exists()) {
            $seq++;
            $candidate = sprintf('INF-%s-%03d', $year, $seq);
        }

        return $candidate;
    }

    public function index(Request $request): JsonResponse
    {
        $query = Inf::with('company')->latest();

        $user = $request->user();
        if (!$user->isAdmin()) {
            $query->where('company_id', $user->company?->id);
        } else if ($request->has('company_id')) {
            $query->where('company_id', $request->company_id);
        }

        return response()->json($query->get());
    }

    public function store(StoreInfRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        if (!$user->isAdmin()) {
            $validated['company_id'] = $user->company?->id;
        }

        if (empty($validated['inf_code'])) {
            $validated['inf_code'] = $this->nextUniqueInfCode();
        }

        $validated['status'] = $validated['status'] ?? 'submitted';
        $validated['submitted_at'] = $validated['submitted_at'] ?? now();

        DB::beginTransaction();
        try {
            $inf = Inf::create($validated);

            $this->createInfChildRecords($inf, $request);
            $this->createInitialApprovalHistory($inf);

            // Audit log: record creation
            $this->auditLog->logCreation('inf', $inf, $request->user());

            DB::commit();

            $inf->refresh();
            $mailSent = $this->sendInfSubmittedConfirmationMail($inf);

            return response()->json([
                'message'   => 'INF created successfully',
                'data'      => $inf,
                'mail_sent' => $mailSent,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('INF Creation Failed: '.$e->getMessage());

            return response()->json([
                'message' => 'Failed to create INF',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function show(Request $request, Inf $inf): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && (int) $inf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if ($request->boolean('wizard')) {
            $inf->load('company');

            return response()->json($inf);
        }

        $inf->load([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.stipendDetail',
            'allowedPrograms.programDepartmentMap',
            'selectionRounds',
            'approvalHistory.actionBy',
        ]);

        return response()->json($inf);
    }

    public function update(Request $request, Inf $inf): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && (int) $inf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $data = $request->all();
        if (!$user->isAdmin()) {
            // Ownership and workflow state are admin-controlled.
            $data = Arr::except($data, self::ADMIN_ONLY_FIELDS);
        }

        $inf->update($data);

        return response()->json([
            'message' => 'INF updated successfully',
            'data'    => $inf,
        ]);
    }

    /**
     * POST /api/infs/{inf}/finalize
     */
    public function finalize(StoreInfRequest $request, Inf $inf): JsonResponse
    {
        $isAdmin = auth()->user() && auth()->user()->role === 'admin';
        if (!$isAdmin && (int) $inf->company_id !== (int) auth()->user()->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $canFinalize = match (true) {
            $isAdmin => true,
            $inf->status === 'draft' => true,
            $inf->status === 'reverted' => true,
            default => false,
        };

        if (! $canFinalize) {
            return response()->json([
                'message' => 'This INF cannot be edited or submitted. It may already have used the allowed revision, or is not in an editable state.',
            ], 422);
        }

        $prevStatus = $inf->status;

        // Capture the original data BEFORE update for audit diff
        $originalData = $inf->getAttributes();

        $validated = $request->validated();
        if (!$isAdmin) {
            // A recruiter can't move a form to another company by changing company_id.
            $validated['company_id'] = $inf->company_id;
        }

        if (empty($validated['inf_code'])) {
            $validated['inf_code'] = $inf->inf_code ?: $this->nextUniqueInfCode($inf->id);
        }

        $validated['status'] = 'submitted';
        $validated['submitted_at'] = now();
        $snapshot = $request->input('wizard_form_data');
        $validated['wizard_form_data'] = is_array($snapshot) ? $snapshot : $inf->wizard_form_data;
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
            $this->deleteInfChildRecords($inf);

            $inf->update($validated);
            $inf->refresh();

            $this->createInfChildRecords($inf, $request);

            $remarks = match ($prevStatus) {
                'reverted' => 'INF resubmitted after CDC feedback',
                'submitted' => 'INF revised by recruiter (one allowed edit after initial submit)',
                default => 'INF submitted for review',
            };

            InfApprovalHistory::create([
                'inf_id'            => $inf->id,
                'action_by_user_id' => $this->resolveActionByUserIdForInf($inf),
                'old_status'        => $prevStatus,
                'new_status'        => 'submitted',
                'remarks'           => $remarks,
                'action_at'         => now(),
            ]);

            // Audit log: record the finalize with before/after diff
            $this->auditLog->logFinalize(
                'inf', $inf, $originalData, $inf->getAttributes(),
                auth()->user(), $prevStatus
            );

            DB::commit();

            $fresh = $inf->fresh()->load(['company']);
            $mailSent = false;
            if (in_array($prevStatus, ['draft', 'reverted'], true)) {
                $mailSent = $this->sendInfSubmittedConfirmationMail($fresh);
            }

            // Audit change notification email — after commit
            try {
                $diffChanges = $this->auditLog->computeDiff($originalData, $inf->getAttributes());
                $this->formApprovalMail->notifyChangeEvent(
                    'inf', $fresh, 'Form ' . ucfirst($remarks),
                    $diffChanges, auth()->user()
                );
            } catch (\Throwable $e) {
                Log::error('INF finalize audit email failed', ['error' => $e->getMessage()]);
            }

            return response()->json([
                'message'   => 'INF submitted successfully',
                'data'      => $fresh,
                'mail_sent' => $mailSent,
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('INF Finalize Failed: '.$e->getMessage());

            return response()->json([
                'message' => 'Failed to submit INF',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * DELETE /api/infs/{inf}?company_id=
     */
    public function destroy(Request $request, Inf $inf): JsonResponse
    {
        $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $inf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if ($inf->status !== 'draft') {
            return response()->json([
                'message' => 'Only draft INFs can be deleted.',
            ], 422);
        }

        DB::beginTransaction();
        try {
            $this->deleteInfChildRecords($inf);
            $inf->approvalHistory()->delete();
            $inf->delete();

            DB::commit();

            return response()->json(['message' => 'INF deleted successfully.'], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('INF Delete Failed: '.$e->getMessage());

            return response()->json([
                'message' => 'Failed to delete INF',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * POST /api/infs/{inf}/request-changes
     */
    public function requestChanges(Request $request, Inf $inf): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        $isAdmin = auth()->user() && auth()->user()->isAdmin();
        if (!$isAdmin && (int) $inf->company_id !== (int) auth()->user()->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if (!in_array($inf->status, ['submitted', 'pending', 'approved'], true)) {
            return response()->json(['message' => 'Only submitted or approved INFs can request changes.'], 422);
        }

        $oldStatus = $inf->status;

        DB::beginTransaction();
        try {
            $inf->update([
                'status' => 'change_requested',
                'change_request_reason' => $request->input('reason'),
                'change_requested_at' => now(),
            ]);

            InfApprovalHistory::create([
                'inf_id' => $inf->id,
                'action_by_user_id' => $this->resolveActionByUserIdForInf($inf),
                'old_status' => $oldStatus,
                'new_status' => 'change_requested',
                'remarks' => 'Recruiter requested changes: ' . $request->input('reason'),
                'action_at' => now(),
            ]);

            // Audit log: record the change request
            $this->auditLog->logChangeRequest(
                'inf', $inf, 'change_requested',
                auth()->user(), $request->input('reason')
            );

            DB::commit();

            // Audit change notification email — after commit
            try {
                $this->formApprovalMail->notifyChangeEvent(
                    'inf', $inf->fresh(['company.user']),
                    'Change Request Submitted',
                    [['field' => 'status', 'old' => $oldStatus, 'new' => 'change_requested']],
                    auth()->user()
                );
            } catch (\Throwable $e) {
                Log::error('INF change request email failed', ['error' => $e->getMessage()]);
            }

            return response()->json([
                'message' => 'Change request submitted successfully.',
                'data' => $inf->refresh(),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('INF Change Request Failed: ' . $e->getMessage());

            return response()->json([
                'message' => 'Failed to submit change request',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    protected function sendInfSubmittedConfirmationMail(Inf $inf): bool
    {
        try {
            $company = Company::find($inf->company_id);
            $to = $company?->official_email;
            if (! $to || ! filter_var($to, FILTER_VALIDATE_EMAIL)) {
                Log::info('INF confirmation mail skipped: invalid or missing official_email for company '.$inf->company_id);

                return false;
            }

            $code = $inf->inf_code ?? ('#'.$inf->id);
            $designation = $inf->designation ?? 'your internship';

            app(GlobalMailService::class)->send(
                $to,
                "INF submitted — {$code}",
                "Dear recruiter,\n\n".
                "This confirms that your Internship Notification Form ({$code}) for «{$designation}» was submitted successfully to the CDC, IIT (ISM) Dhanbad.\n\n".
                "The placement team will review your form and respond within 2–3 working days.\n\n".
                "— CDC Portal, IIT (ISM) Dhanbad\n"
            );

            return true;
        } catch (\Throwable $e) {
            Log::warning('INF confirmation mail failed: '.$e->getMessage());

            return false;
        }
    }

    protected function deleteInfChildRecords(Inf $inf): void
    {
        $inf->load(['eligibilityRule', 'allowedPrograms.stipendDetail']);

        if ($inf->eligibilityRule) {
            $inf->eligibilityRule->delete();
        }

        foreach ($inf->allowedPrograms as $prog) {
            if ($prog->stipendDetail) {
                $prog->stipendDetail->delete();
            }
            $prog->delete();
        }

        $inf->allowedGenders()->delete();
        $inf->selectionRounds()->delete();
    }

    protected function createInfChildRecords(Inf $inf, Request $request): void
    {
        $eligibility = $request->input('eligibility');
        if (is_array($eligibility)) {
            InfEligibilityRule::create(array_merge(
                $eligibility,
                ['inf_id' => $inf->id]
            ));
        }

        $allowedGenders = $request->input('allowed_genders');
        if (is_array($allowedGenders)) {
            foreach ($allowedGenders as $gender) {
                InfAllowedGender::create([
                    'inf_id'      => $inf->id,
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

                $programRow = InfAllowedProgram::create([
                    'inf_id'                    => $inf->id,
                    'program_department_map_id' => $mapId,
                    'display_name'              => $prog['display_name'] ?? null,
                ]);

                if (! empty($prog['stipend']) && is_array($prog['stipend'])) {
                    InfStipendDetail::create(array_merge(
                        $prog['stipend'],
                        ['inf_allowed_program_id' => $programRow->id]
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
                InfSelectionRound::create(array_merge($round, [
                    'inf_id'      => $inf->id,
                    'round_order' => $idx + 1,
                ]));
            }
        }
    }

    protected function createInitialApprovalHistory(Inf $inf): void
    {
        InfApprovalHistory::create([
            'inf_id'            => $inf->id,
            'action_by_user_id' => $this->resolveActionByUserIdForInf($inf),
            'old_status'        => null,
            'new_status'        => 'submitted',
            'remarks'           => 'INF submitted for review',
            'action_at'         => now(),
        ]);
    }

    protected function resolveActionByUserIdForInf(Inf $inf): int
    {
        $fromCompany = Company::whereKey($inf->company_id)->value('user_id');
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
