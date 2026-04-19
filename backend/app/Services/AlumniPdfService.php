<?php

namespace App\Services;

use App\Models\AlumniApplication;
use Carbon\Carbon;

/**
 * Formats alumni mentorship applications for DomPDF (Barryvdh/laravel-dompdf).
 */
class AlumniPdfService
{
    private const TZ = 'Asia/Kolkata';

    public function formatForPdf(int $id): array
    {
        $app = AlumniApplication::findOrFail($id);

        return [
            'meta' => [
                'application_id' => $app->id,
                'status'           => ucfirst($app->status ?? 'submitted'),
                'submitted_at'     => $app->created_at
                    ? Carbon::parse($app->created_at)->timezone(self::TZ)->format('d M Y, h:i A')
                    : '—',
            ],
            'applicant' => [
                'full_name'          => $app->full_name ?: 'N/A',
                'email'              => $app->email ?: 'N/A',
                'phone_number'       => $app->phone_number ?: 'N/A',
                'year_of_completion' => $app->year_of_completion ? (string) $app->year_of_completion : 'N/A',
                'programme'          => $this->lineWithOther($app->programme, $app->programme_other),
                'department'         => $this->lineWithOther($app->department, $app->department_other),
                'branch'             => $this->lineWithOther($app->branch, $app->branch_other),
                'current_job'        => $app->current_job ?: 'N/A',
                'organisation'       => $app->organisation ?: 'N/A',
                'areas_of_interest'  => $app->areas_of_interest ?: 'N/A',
                'linkedin_url'       => $app->linkedin_url ?: 'N/A',
                'general_comments'   => $app->general_comments ? trim((string) $app->general_comments) : null,
            ],
            'generated_at' => Carbon::now()->timezone(self::TZ)->format('d M Y, h:i A'),
        ];
    }

    private function lineWithOther(?string $main, ?string $other): string
    {
        $main = $main ? trim($main) : '';
        $other = $other ? trim($other) : '';
        if ($main === 'Other' && $other !== '') {
            return 'Other — '.$other;
        }
        if ($main !== '') {
            return $main;
        }

        return 'N/A';
    }
}
