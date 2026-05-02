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
     * Return all JNFs for the authenticated user's company.
     * Admins can optionally pass ?company_id= to view a specific company.
     */
    public function jnfs(Request $request): JsonResponse
    {
        $companyId = $this->resolveCompanyId($request);

        // List view only needs columns on `jnfs`; avoid eager-loading child tables
        // so a partially migrated DB (missing e.g. selection_rounds) still works.
        $query = Jnf::with(['company'])->latest();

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
     * Return all INFs for the authenticated user's company.
     */
    public function infs(Request $request): JsonResponse
    {
        $companyId = $this->resolveCompanyId($request);

        $query = Inf::with(['company'])->latest();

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
        $companyId = $this->resolveCompanyId($request);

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

    /**
     * Determine the company_id to filter by.
     * - Admins can explicitly pass ?company_id= (or omit for all).
     * - Recruiters are locked to their own company.
     */
    private function resolveCompanyId(Request $request): ?int
    {
        $user = $request->user();

        // Admins can view any company (or all if no filter)
        if ($user->isAdmin()) {
            $explicit = $request->query('company_id');
            return $explicit ? (int) $explicit : null;
        }

        // Recruiters can only see their own company
        return $user->company?->id;
    }
}
