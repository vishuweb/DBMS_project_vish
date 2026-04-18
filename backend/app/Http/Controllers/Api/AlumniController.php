<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AlumniController extends Controller
{
    /**
     * Store a new alumni mentorship application.
     */
    public function store(Request $request): JsonResponse
    {
        return response()->json(['message' => 'Alumni application submitted.'], 201);
    }

    /**
     * List all alumni mentorship applications.
     */
    public function index(): JsonResponse
    {
        return response()->json(['data' => [], 'total' => 0]);
    }
}
