<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AlumniApplication;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class AlumniController extends Controller
{
    /**
     * Public: alumni mentorship application submit.
     */
    public function store(Request $request): JsonResponse
    {
        $currentYear = (int) date('Y');

        $validated = $request->validate([
            'email'               => 'required|email|max:255',
            'full_name'           => 'required|string|max:255',
            'phone_number'        => ['required', 'string', 'max:64', 'regex:/^\+?[\d\s\-]{10,}$/'],
            'year_of_completion'  => "required|integer|min:1926|max:{$currentYear}",
            'programme'           => 'required|string|max:255',
            'programme_other'     => 'nullable|string|max:255',
            'department'          => 'required|string|max:255',
            'department_other'    => 'nullable|string|max:255',
            'branch'              => 'required|string|max:255',
            'branch_other'        => 'nullable|string|max:255',
            'current_job'         => 'required|string',
            'organisation'        => 'required|string|max:255',
            'areas_of_interest'   => 'required|string',
            'linkedin_url'        => 'required|string|max:512|starts_with:https://',
            'general_comments'    => 'nullable|string',
        ]);

        if (($validated['programme'] ?? '') === 'Other' && empty(trim((string) ($validated['programme_other'] ?? '')))) {
            return response()->json(['message' => 'Please specify your programme.'], 422);
        }
        if (($validated['department'] ?? '') === 'Other' && empty(trim((string) ($validated['department_other'] ?? '')))) {
            return response()->json(['message' => 'Please specify your department.'], 422);
        }
        if (($validated['branch'] ?? '') === 'Other' && empty(trim((string) ($validated['branch_other'] ?? '')))) {
            return response()->json(['message' => 'Please specify your branch / specialisation.'], 422);
        }

        $app = AlumniApplication::create([
            'email'              => $validated['email'],
            'full_name'          => $validated['full_name'],
            'phone_number'       => $validated['phone_number'],
            'year_of_completion' => (int) $validated['year_of_completion'],
            'programme'          => $validated['programme'],
            'programme_other'    => $validated['programme_other'] ?? null,
            'department'         => $validated['department'],
            'department_other'   => $validated['department_other'] ?? null,
            'branch'             => $validated['branch'],
            'branch_other'       => $validated['branch_other'] ?? null,
            'current_job'        => $validated['current_job'],
            'organisation'       => $validated['organisation'],
            'areas_of_interest'  => $validated['areas_of_interest'],
            'linkedin_url'       => $validated['linkedin_url'],
            'general_comments'   => $validated['general_comments'] ?? null,
            'status'             => 'submitted',
        ]);

        return response()->json([
            'message' => 'Alumni application submitted.',
            'data'    => $app,
        ], 201);
    }

    /**
     * Admin dashboard: list mentorship applications (newest first).
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->query('per_page', 50), 1), 500);

        $query = AlumniApplication::query()->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        $paginator = $query->paginate($perPage);

        return response()->json($paginator);
    }
}
