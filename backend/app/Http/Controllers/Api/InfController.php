<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInfRequest;
use App\Models\Inf;
use App\Models\InfEligibilityRule;
use App\Models\InfAllowedGender;
use App\Models\InfAllowedProgram;
use App\Models\InfStipendDetail;
use App\Models\InfSelectionRound;
use App\Models\InfApprovalHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InfController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Inf::with('company')->latest();

        if ($request->has('company_id')) {
            $query->where('company_id', $request->company_id);
        }

        return response()->json($query->get());
    }

    public function store(StoreInfRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Auto-generate INF code if not provided
        if (empty($validated['inf_code'])) {
            $year  = date('Y');
            $count = Inf::whereYear('created_at', $year)->count() + 1;
            $validated['inf_code'] = sprintf('INF-%s-%03d', $year, $count);
        }

        $validated['status']       = $validated['status'] ?? 'submitted';
        $validated['submitted_at'] = $validated['submitted_at'] ?? now();

        DB::beginTransaction();
        try {
            $inf = Inf::create($validated);

            // --- Eligibility Rule ---
            $eligibility = $request->input('eligibility');
            if (is_array($eligibility)) {
                InfEligibilityRule::create(array_merge(
                    $eligibility,
                    ['inf_id' => $inf->id]
                ));
            }

            // --- Allowed Genders ---
            $allowedGenders = $request->input('allowed_genders');
            if (is_array($allowedGenders)) {
                foreach ($allowedGenders as $gender) {
                    InfAllowedGender::create([
                        'inf_id'      => $inf->id,
                        'gender_code' => is_array($gender) ? ($gender['gender_code'] ?? 'All') : $gender,
                    ]);
                }
            }

            // --- Allowed Programs + Stipend Details ---
            $allowedPrograms = $request->input('allowed_programs');
            if (is_array($allowedPrograms)) {
                foreach ($allowedPrograms as $prog) {
                    if (!is_array($prog)) continue;
                    $programRow = InfAllowedProgram::create([
                        'inf_id'                   => $inf->id,
                        'program_department_map_id' => $prog['program_department_map_id'] ?? null,
                        'display_name'              => $prog['display_name'] ?? null,
                    ]);

                    if (!empty($prog['stipend']) && is_array($prog['stipend'])) {
                        InfStipendDetail::create(array_merge(
                            $prog['stipend'],
                            ['inf_allowed_program_id' => $programRow->id]
                        ));
                    }
                }
            }

            // --- Selection Rounds ---
            $selectionRounds = $request->input('selection_rounds');
            if (is_array($selectionRounds)) {
                foreach ($selectionRounds as $idx => $round) {
                    if (!is_array($round)) continue;
                    InfSelectionRound::create(array_merge($round, [
                        'inf_id'      => $inf->id,
                        'round_order' => $idx + 1,
                    ]));
                }
            }

            // --- Approval History ---
            InfApprovalHistory::create([
                'inf_id'            => $inf->id,
                'action_by_user_id' => auth()->id() ?? 1,
                'old_status'        => null,
                'new_status'        => 'submitted',
                'remarks'           => 'INF submitted for review',
                'action_at'         => now(),
            ]);

            DB::commit();

            return response()->json([
                'message' => 'INF created successfully',
                'data'    => $inf,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            \Illuminate\Support\Facades\Log::error('INF Creation Failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to create INF',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function show(Inf $inf): JsonResponse
    {
        $inf->load([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.stipendDetail',
            'selectionRounds',
            'approvalHistory',
        ]);

        return response()->json($inf);
    }

    public function update(Request $request, Inf $inf): JsonResponse
    {
        $inf->update($request->all());

        return response()->json([
            'message' => 'INF updated successfully',
            'data'    => $inf,
        ]);
    }
}
