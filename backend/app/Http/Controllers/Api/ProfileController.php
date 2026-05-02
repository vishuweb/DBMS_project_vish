<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    /**
     * Return the company profile for a given company_id.
     * Usage: GET /api/profile?company_id=1
     */
    public function show(Request $request): JsonResponse
    {
        $companyId = $request->query('company_id');

        if (!$companyId) {
            return response()->json(['message' => 'company_id is required'], 422);
        }

        $user = $request->user();
        if (!$user->isAdmin() && (int) $companyId !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $company = Company::with(['contacts', 'user'])->find($companyId);

        if (!$company) {
            return response()->json(['message' => 'Company not found'], 404);
        }

        return response()->json($company);
    }
}
