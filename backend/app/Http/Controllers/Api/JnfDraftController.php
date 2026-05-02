<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\JnfDraft;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JnfDraftController extends Controller
{
    /**
     * POST /api/jnf-draft/save
     *
     * Create or update the draft for a company.
     * Uses upsert on company_id — only one draft per company at a time.
     *
     * Body: { company_id, current_step, form_data }
     */
    public function save(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_id'   => 'required|integer|exists:companies,id',
            'current_step' => 'required|integer|min:0|max:4',
            'form_data'    => 'nullable|array',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $validated['company_id'] !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $draft = JnfDraft::updateOrCreate(
            ['company_id' => $validated['company_id']],
            [
                'current_step'  => $validated['current_step'],
                'form_data'     => $validated['form_data'] ?? [],
                'last_saved_at' => now(),
            ]
        );

        return response()->json([
            'message'       => 'Draft saved successfully.',
            'draft_id'      => $draft->id,
            'last_saved_at' => $draft->last_saved_at?->toISOString(),
        ]);
    }

    /**
     * GET /api/jnf-draft?company_id={id}
     *
     * Fetch the current draft for a company.
     * Returns null data if no draft exists (not an error).
     */
    public function load(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $validated['company_id'] !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $draft = JnfDraft::where('company_id', $validated['company_id'])->first();

        if (!$draft) {
            return response()->json([
                'draft' => null,
                'message' => 'No draft found.',
            ]);
        }

        return response()->json([
            'draft' => [
                'id'            => $draft->id,
                'current_step'  => $draft->current_step,
                'form_data'     => $draft->form_data ?? [],
                'last_saved_at' => $draft->last_saved_at?->toISOString(),
            ],
        ]);
    }

    /**
     * DELETE /api/jnf-draft?company_id={id}
     *
     * Delete the draft after successful final submission.
     * Called by the frontend after POST /api/jnfs succeeds.
     */
    public function destroy(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $validated['company_id'] !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $deleted = JnfDraft::where('company_id', $validated['company_id'])->delete();

        return response()->json([
            'message' => $deleted ? 'Draft deleted.' : 'No draft to delete.',
        ]);
    }
}
