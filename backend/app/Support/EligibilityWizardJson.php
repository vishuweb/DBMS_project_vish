<?php

namespace App\Support;

/**
 * Wizard stores branch matrices as JSON in eligibility_rules.additional_text.
 */
class EligibilityWizardJson
{
    /**
     * @return array{
     *   is_matrix: bool,
     *   sections: list<array{title: string, rows: list<array{branch: string, min_cgpa: string, max_backlogs: string}>}>,
     *   phd: string|null,
     *   ma: bool,
     *   plain_text: string|null
     * }
     */
    public static function parse(?string $raw): array
    {
        $empty = [
            'is_matrix' => false,
            'sections' => [],
            'phd' => null,
            'ma' => false,
            'plain_text' => null,
        ];

        if ($raw === null || trim($raw) === '') {
            return $empty;
        }

        $decoded = json_decode($raw, true);
        if (! is_array($decoded)) {
            $empty['plain_text'] = $raw;

            return $empty;
        }

        $labels = [
            'btech' => 'B.Tech / Dual Degree / Int. M.Tech',
            'mtech' => 'M.Tech (GATE)',
            'msc' => 'M.Sc / M.Sc.Tech (JAM)',
            'mba' => 'MBA (CAT)',
        ];

        $matrixFound = false;
        $sections = [];

        foreach ($labels as $key => $title) {
            if (! isset($decoded[$key]) || ! is_array($decoded[$key])) {
                continue;
            }
            $rows = [];
            foreach ($decoded[$key] as $branch => $entry) {
                if (! is_array($entry) || ! array_key_exists('selected', $entry)) {
                    continue;
                }
                $matrixFound = true;
                if (empty($entry['selected'])) {
                    continue;
                }
                $rows[] = [
                    'branch' => (string) $branch,
                    'min_cgpa' => isset($entry['min_cgpa']) && $entry['min_cgpa'] !== ''
                        ? (string) $entry['min_cgpa']
                        : '—',
                    'max_backlogs' => isset($entry['max_backlogs']) && $entry['max_backlogs'] !== ''
                        ? (string) $entry['max_backlogs']
                        : '—',
                ];
            }
            if ($rows !== []) {
                $sections[] = ['title' => $title, 'rows' => $rows];
            }
        }

        if (! $matrixFound) {
            $empty['plain_text'] = $raw;

            return $empty;
        }

        $phd = null;
        if (! empty($decoded['phd']) && is_string($decoded['phd'])) {
            $phd = trim($decoded['phd']) !== '' ? $decoded['phd'] : null;
        }

        $ma = ! empty($decoded['ma']);

        return [
            'is_matrix' => true,
            'sections' => $sections,
            'phd' => $phd,
            'ma' => $ma,
            'plain_text' => null,
        ];
    }
}
