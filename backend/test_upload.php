<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$pdfContent = "%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n>>\nendobj\n";
$fileName = \Illuminate\Support\Str::random(10) . '.pdf';
$tmpPath = "pdf_tmp/" . $fileName;

// manually write the file using disk
Illuminate\Support\Facades\Storage::disk('local')->put($tmpPath, $pdfContent);

$fullPath = storage_path('app/' . $tmpPath);

echo "FullPath: " . $fullPath . "\n";
echo "Exists in PHP immediately? " . (file_exists($fullPath) ? 'Yes' : 'No') . "\n";

$safePdfPath = escapeshellarg($fullPath);
$safeScript = escapeshellarg(base_path('test_file.py'));

$pythonBin = 'python';
$cmd = "{$pythonBin} {$safeScript} {$safePdfPath} 2>&1";

echo "Cmd: $cmd\n";
echo "Output: \n" . shell_exec($cmd);

// Clean up
@unlink($fullPath);
