<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class PdfParseController extends Controller
{
    /**
     * Accept a PDF upload, run the Python LLM parser (Ollama), and return
     * a structured JSON payload ready to pre-fill JNF / INF forms.
     *
     * POST /api/parse-pdf
     * Form fields:
     *   file      – (required) PDF file, max 5 MB
     *   form_type – (optional) "jnf" | "inf"  (default: "jnf")
     */
    public function parse(Request $request): JsonResponse
    {
        // Ollama cold-start/model-load can exceed default PHP 30s.
        @set_time_limit(180);
        @ini_set('max_execution_time', '180');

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

        // Temporarily merge stderr to stdout to see the real python error in the "detail" response.
        $envPrefix = PHP_OS_FAMILY === 'Windows' ? '' : 'PYTHONWARNINGS=ignore ';
        $cmd = "{$envPrefix}{$pythonBin} {$safeScript} {$safePdfPath} {$safeFormType} 2>&1";
        $output = shell_exec($cmd);

        // ── 5. Clean up temp file ──────────────────────────────────────────
        $this->cleanUp($fullPath);

        // ── 6. Parse output ────────────────────────────────────────────────
        if ($output === null || $output === '') {
            Log::error('PdfParseController: Python script produced no output. CMD: '.$cmd);
            return response()->json([
                'error' => 'PDF parser returned no output. Install Python deps and ensure Ollama is running with a Qwen model.',
            ], 500);
        }

        $trimmed = trim($output);
        $decoded = json_decode($trimmed, true);
        $parsedOk = json_last_error() === JSON_ERROR_NONE && is_array($decoded);

        if (! $parsedOk && preg_match('/\{[\s\S]*\}/', $trimmed, $m)) {
            $decoded = json_decode($m[0], true);
            $parsedOk = json_last_error() === JSON_ERROR_NONE && is_array($decoded);
        }

        if (! $parsedOk) {
            Log::error('PdfParseController: Non-JSON output from parser: '.substr($trimmed, 0, 2000));
            return response()->json([
                'error'  => 'PDF parser returned unexpected output. Ensure Python deps are installed and Ollama (Qwen) is running.',
                'detail' => substr($trimmed, 0, 500),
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
            base_path('../venv/Scripts/python.exe'),
            base_path('../venv/bin/python'),
            'python3',
            'python',
            'C:\\Users\\Dell\\AppData\\Local\\Programs\\Python\\Python312\\python.exe',
            'C:\\Python312\\python.exe',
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
