<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AlumniPdfService;
use App\Services\InfPdfService;
use App\Services\JnfPdfService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class PdfController extends Controller
{
    /**
     * Download a professionally formatted JNF as PDF.
     *
     * GET /api/pdf/jnf/{id}
     */
    public function downloadJnf(Request $request, int $id)
    {
        $jnf = \App\Models\Jnf::findOrFail($id);
        $user = $request->user();
        if (!$user->isAdmin() && (int) $jnf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $service = new JnfPdfService();
        $data = $service->formatForPdf($id);

        $pdf = Pdf::loadView('pdf.jnf-pdf', $data)
            ->setPaper('a4', 'portrait')
            ->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'dejavu sans',
                'dpi' => 150,
                'fontHeightRatio' => 1.1,
            ]);

        $filename = str_replace(' ', '_', $data['meta']['jnf_code']) . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * Download a formatted INF as PDF (same DomPDF pipeline as JNF).
     *
     * GET /api/pdf/inf/{id}
     */
    public function downloadInf(Request $request, int $id)
    {
        $inf = \App\Models\Inf::findOrFail($id);
        $user = $request->user();
        if (!$user->isAdmin() && (int) $inf->company_id !== (int) $user->company?->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $service = new InfPdfService();
        $data = $service->formatForPdf($id);

        $pdf = Pdf::loadView('pdf.inf-pdf', $data)
            ->setPaper('a4', 'portrait')
            ->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'dejavu sans',
                'dpi' => 150,
                'fontHeightRatio' => 1.1,
            ]);

        $filename = str_replace(' ', '_', $data['meta']['inf_code']).'.pdf';

        return $pdf->download($filename);
    }

    /**
     * Download alumni mentorship application as PDF (DomPDF).
     *
     * GET /api/pdf/alumni/{id}
     */
    public function downloadAlumni(Request $request, int $id)
    {
        $service = new AlumniPdfService();
        $data = $service->formatForPdf($id);

        $pdf = Pdf::loadView('pdf.alumni-pdf', $data)
            ->setPaper('a4', 'portrait')
            ->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'dejavu sans',
                'dpi' => 150,
                'fontHeightRatio' => 1.1,
            ]);

        $safeName = preg_replace('/[^a-zA-Z0-9_-]+/', '_', $data['applicant']['full_name'] ?? 'application');
        $filename = 'Alumni_Mentorship_'.$safeName.'_'.$id.'.pdf';

        return $pdf->download($filename);
    }
}
