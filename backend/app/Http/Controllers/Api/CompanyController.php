<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCompanyRequest;
use App\Models\Company;
use Illuminate\Http\JsonResponse;

class CompanyController extends Controller
{
    public function store(StoreCompanyRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        if (!$user->isAdmin()) {
            if ($user->company) {
                return response()->json(['message' => 'You already have a company.'], 403);
            }
            $validated['user_id'] = $user->id;
        }

        $company = Company::create($validated);

        return response()->json([
            'message' => 'Company created successfully',
            'data' => $company,
        ], 201);
    }
}