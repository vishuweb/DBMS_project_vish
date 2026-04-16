<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InfEligibilityRule extends Model
{
    protected $table = 'inf_eligibility_rules';

    protected $fillable = [
        'inf_id',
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

    public function inf()
    {
        return $this->belongsTo(Inf::class);
    }
}
