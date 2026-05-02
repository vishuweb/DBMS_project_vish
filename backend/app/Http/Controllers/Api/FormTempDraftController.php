<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FormTempDraft;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FormTempDraftController extends Controller
{
    public function save(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
            'form_type' => 'required|in:jnf,inf',
            'current_step' => 'required|integer|min:0|max:4',
            'form_data' => 'nullable|array',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $validated['company_id'] !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $draft = FormTempDraft::updateOrCreate(
            [
                'company_id' => $validated['company_id'],
                'form_type' => $validated['form_type'],
            ],
            [
                'current_step' => $validated['current_step'],
                'form_data' => $validated['form_data'] ?? [],
                'last_saved_at' => now(),
            ]
        );

        return response()->json([
            'message' => 'Temp draft saved.',
            'data' => $draft,
        ]);
    }

    public function load(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
            'form_type' => 'required|in:jnf,inf',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $validated['company_id'] !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $draft = FormTempDraft::where('company_id', $validated['company_id'])
            ->where('form_type', $validated['form_type'])
            ->first();

        return response()->json([
            'data' => $draft,
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_id' => 'required|integer|exists:companies,id',
            'form_type' => 'required|in:jnf,inf',
        ]);

        $user = $request->user();
        if (!$user->isAdmin() && (int) $validated['company_id'] !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        FormTempDraft::where('company_id', $validated['company_id'])
            ->where('form_type', $validated['form_type'])
            ->delete();

        return response()->json([
            'message' => 'Temp draft cleared.',
        ]);
    }
}

