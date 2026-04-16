<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class EligibilityRule extends Model
{
    use HasFactory;

    protected $fillable = [
        'jnf_id',
        'min_cgpa',
        'max_backlogs_allowed',
        'active_backlogs_allowed',
        'min_class_10_percent',
        'min_class_12_percent',
        'additional_text',
    ];

    protected $casts = [
        'active_backlogs_allowed' => 'boolean',
    ];

    public function jnf()
    {
        return $this->belongsTo(Jnf::class);
    }
}