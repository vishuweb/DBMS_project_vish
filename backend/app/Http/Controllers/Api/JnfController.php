<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreJnfRequest;
use App\Http\Requests\UpdateJnfRequest;
use App\Models\Jnf;
use App\Models\EligibilityRule;
use App\Models\JnfAllowedGender;
use App\Models\JnfAllowedProgram;
use App\Models\JnfSalaryDetail;
use App\Models\SelectionRound;
use App\Models\ApprovalHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class JnfController extends Controller
{
    public function index(): JsonResponse
    {
        $jnfs = Jnf::with('company')->latest()->get();

        return response()->json($jnfs);
    }

    public function store(StoreJnfRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Auto-generate JNF code if not provided
        if (empty($validated['jnf_code'])) {
            $year     = date('Y');
            $count    = Jnf::whereYear('created_at', $year)->count() + 1;
            $validated['jnf_code'] = sprintf('JNF-%s-%03d', $year, $count);
        }

        // Set default status
        $validated['status']       = $validated['status'] ?? 'submitted';
        $validated['submitted_at'] = $validated['submitted_at'] ?? now();

        DB::beginTransaction();
        try {
            $jnf = Jnf::create($validated);

            // --- Eligibility Rule ---
            $eligibility = $request->input('eligibility');
            if (is_array($eligibility)) {
                EligibilityRule::create(array_merge(
                    $eligibility,
                    ['jnf_id' => $jnf->id]
                ));
            }

            // --- Allowed Genders ---
            $allowedGenders = $request->input('allowed_genders');
            if (is_array($allowedGenders)) {
                foreach ($allowedGenders as $gender) {
                    JnfAllowedGender::create([
                        'jnf_id'      => $jnf->id,
                        'gender_code' => is_array($gender) ? ($gender['gender_code'] ?? 'All') : $gender,
                    ]);
                }
            }

            // --- Allowed Programs + Salary Details ---
            $allowedPrograms = $request->input('allowed_programs');
            if (is_array($allowedPrograms)) {
                foreach ($allowedPrograms as $prog) {
                    if (!is_array($prog)) continue;
                    $programRow = JnfAllowedProgram::create([
                        'jnf_id'                   => $jnf->id,
                        'program_department_map_id' => $prog['program_department_map_id'] ?? null,
                        'display_name'              => $prog['display_name'] ?? null,
                    ]);

                    if (!empty($prog['salary']) && is_array($prog['salary'])) {
                        JnfSalaryDetail::create(array_merge(
                            $prog['salary'],
                            ['jnf_allowed_program_id' => $programRow->id]
                        ));
                    }
                }
            }

            // --- Selection Rounds ---
            $selectionRounds = $request->input('selection_rounds');
            if (is_array($selectionRounds)) {
                foreach ($selectionRounds as $idx => $round) {
                    if (!is_array($round)) continue;
                    SelectionRound::create(array_merge($round, [
                        'jnf_id'      => $jnf->id,
                        'round_order' => $idx + 1,
                    ]));
                }
            }

            // --- Approval History ---
            ApprovalHistory::create([
                'jnf_id'            => $jnf->id,
                'action_by_user_id' => auth()->id() ?? 1,
                'old_status'        => null,
                'new_status'        => 'submitted',
                'remarks'           => 'JNF submitted for review',
                'action_at'         => now(),
            ]);

            DB::commit();

            return response()->json([
                'message' => 'JNF created successfully',
                'data'    => $jnf,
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

    public function show(Jnf $jnf): JsonResponse
    {
        $jnf->load([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.salaryDetail',
            'selectionRounds',
            'attachments',
            'approvalHistory',
        ]);

        return response()->json($jnf);
    }

    public function update(UpdateJnfRequest $request, Jnf $jnf): JsonResponse
    {
        $jnf->update($request->validated());

        return response()->json([
            'message' => 'JNF updated successfully',
            'data'    => $jnf,
        ]);
    }
}