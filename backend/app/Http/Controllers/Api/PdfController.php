<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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
     * Download INF as PDF — placeholder for future implementation.
     */
    public function downloadInf(Request $request, int $id)
    {
        return response()->json(['message' => 'INF PDF download not yet implemented.'], 501);
    }

    /**
     * Download Alumni application as PDF — placeholder for future implementation.
     */
    public function downloadAlumni(Request $request, int $id)
    {
        return response()->json(['message' => 'Alumni PDF download not yet implemented.'], 501);
    }
}
