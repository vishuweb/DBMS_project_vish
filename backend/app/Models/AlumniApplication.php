<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class AlumniApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'full_name',
        'phone_number',
        'year_of_completion',
        'programme',
        'programme_other',
        'department',
        'department_other',
        'branch',
        'branch_other',
        'current_job',
        'organisation',
        'areas_of_interest',
        'linkedin_url',
        'general_comments',
        'status',
    ];

    /**
     * Safe count when migrating or if table is missing (returns 0).
     */
    public static function safeCount(?string $status = null): int
    {
        try {
            $q = static::query();
            if ($status !== null && $status !== '') {
                $q->where('status', $status);
            }

            return $q->count();
        } catch (\Throwable $e) {
            return 0;
        }
    }
}
