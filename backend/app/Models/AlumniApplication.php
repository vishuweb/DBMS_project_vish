<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

/**
 * Stub model for Alumni Mentorship Applications.
 * Table creation is deferred — stats return 0 safely.
 */
class AlumniApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
        'graduation_year',
        'company',
        'role',
        'message',
        'status',
    ];

    /**
     * Override the table count to return 0 safely if table doesn't exist yet.
     */
    public static function safeCount(string $status = null): int
    {
        try {
            $q = static::query();
            if ($status) $q->where('status', $status);
            return $q->count();
        } catch (\Exception $e) {
            return 0;
        }
    }
}
