<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class PdfParseController extends Controller
{
    /**
     * Accept a PDF upload, run the Python PDF parser, and return
     * a structured JSON payload ready to pre-fill JNF / INF forms.
     *
     * POST /api/parse-pdf
     * Form fields:
     *   file      – (required) PDF file, max 5 MB
     *   form_type – (optional) "jnf" | "inf"  (default: "jnf")
     */
    public function parse(Request $request): JsonResponse
    {
        // ── 1. Validate ────────────────────────────────────────────────────
        $request->validate([
            'file'      => 'required|file|mimes:pdf|max:5120',
            'form_type' => 'nullable|in:jnf,inf',
        ]);

        $formType = $request->input('form_type', 'jnf');

        // ── 2. Store the uploaded file temporarily ─────────────────────────
        $uploaded  = $request->file('file');
        $tmpPath   = $uploaded->store('pdf_tmp', 'local');
        $fullPath  = \Illuminate\Support\Facades\Storage::disk('local')->path($tmpPath);

        // ── 3. Locate the Python script ────────────────────────────────────
        $scriptPath = base_path('pdf_parser/pdf_parser.py');

        if (!file_exists($scriptPath)) {
            $this->cleanUp($fullPath);
            return response()->json([
                'error' => 'PDF parser script not found. Ensure pdf_parser/pdf_parser.py exists.',
            ], 500);
        }

        // ── 4. Run the parser ──────────────────────────────────────────────
        // Escape arguments to prevent shell injection
        $safePdfPath   = escapeshellarg($fullPath);
        $safeFormType  = escapeshellarg($formType);
        $safeScript    = escapeshellarg($scriptPath);

        // Try "python" first, fall back to "python3"
        $pythonBin = $this->findPython();

        $cmd    = "{$pythonBin} {$safeScript} {$safePdfPath} {$safeFormType} 2>&1";
        $output = shell_exec($cmd);

        // ── 5. Clean up temp file ──────────────────────────────────────────
        $this->cleanUp($fullPath);

        // ── 6. Parse output ────────────────────────────────────────────────
        if (empty($output)) {
            Log::error('PdfParseController: Python script produced no output. CMD: ' . $cmd);
            return response()->json([
                'error' => 'PDF parser returned no output. Check that Python and pypdf are installed.',
            ], 500);
        }

        // The script prints exactly one JSON line on stdout
        $decoded = json_decode(trim($output), true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::error('PdfParseController: Non-JSON output from parser: ' . $output);
            return response()->json([
                'error'  => 'PDF parser returned unexpected output.',
                'detail' => substr($output, 0, 300),
            ], 500);
        }

        // Propagate parser-level errors (e.g. "No text extracted")
        if (isset($decoded['error'])) {
            return response()->json(['error' => $decoded['error']], 422);
        }

        return response()->json([
            'success'  => true,
            'form_type' => $formType,
            'data'     => $decoded,
        ]);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private function findPython(): string
    {
        $paths = [
            'python', 
            'python3',
            'C:\\Users\\Dell\\AppData\\Local\\Programs\\Python\\Python312\\python.exe',
            'C:\\Python312\\python.exe'
        ];

        foreach ($paths as $bin) {
            if (!$bin) continue;
            // Need to wrap the binary name in quotes if it has spaces or is absolute
            $safeBin = str_contains($bin, '\\') ? escapeshellarg($bin) : $bin;
            $test = shell_exec("{$safeBin} --version 2>&1");
            if ($test && str_starts_with(trim($test), 'Python')) {
                return $safeBin;
            }
        }
        return 'python'; // last resort
    }

    private function cleanUp(string $path): void
    {
        if (file_exists($path)) {
            @unlink($path);
        }
    }
}
