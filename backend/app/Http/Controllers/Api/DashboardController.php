<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jnf;
use App\Models\Inf;
use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * Return all JNFs for a given company.
     */
    public function jnfs(Request $request): JsonResponse
    {
        $companyId = $request->query('company_id');

        $query = Jnf::with([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms.salaryDetail',
            'selectionRounds',
            'attachments',
            'approvalHistory',
        ])->latest();

        if ($companyId) {
            $query->where('company_id', $companyId);
        }

        $jnfs = $query->get();

        // Normalise legacy 'pending' → 'submitted'
        $jnfs->each(fn($j) => $j->status === 'pending' && ($j->status = 'submitted'));

        return response()->json([
            'data'  => $jnfs,
            'total' => $jnfs->count(),
        ]);
    }

    /**
     * Return all INFs for a given company.
     */
    public function infs(Request $request): JsonResponse
    {
        $companyId = $request->query('company_id');

        $query = Inf::with([
            'company',
            'eligibilityRule',
            'allowedGenders',
            'allowedPrograms',
            'selectionRounds',
            'approvalHistory',
        ])->latest();

        if ($companyId) {
            $query->where('company_id', $companyId);
        }

        $infs = $query->get();

        // Normalise legacy 'pending' → 'submitted'
        $infs->each(fn($i) => $i->status === 'pending' && ($i->status = 'submitted'));

        return response()->json([
            'data'  => $infs,
            'total' => $infs->count(),
        ]);
    }

    /**
     * Return summary stats for a company's JNFs.
     */
    public function stats(Request $request): JsonResponse
    {
        $companyId = $request->query('company_id');

        $query = Jnf::query();

        if ($companyId) {
            $query->where('company_id', $companyId);
        }

        $all       = (clone $query)->count();
        $draft     = (clone $query)->where('status', 'draft')->count();
        $submitted = (clone $query)->whereIn('status', ['submitted', 'pending'])->count();
        $approved  = (clone $query)->where('status', 'approved')->count();
        $rejected  = (clone $query)->where('status', 'rejected')->count();

        return response()->json([
            'total'     => $all,
            'draft'     => $draft,
            'submitted' => $submitted,
            'approved'  => $approved,
            'rejected'  => $rejected,
        ]);
    }
}
