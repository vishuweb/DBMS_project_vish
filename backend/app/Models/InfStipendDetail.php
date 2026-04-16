<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InfStipendDetail extends Model
{
    protected $table = 'inf_stipend_details';

    protected $fillable = [
        'inf_allowed_program_id',
        'monthly_stipend',
        'total_stipend',
    ];

    public function allowedProgram()
    {
        return $this->belongsTo(InfAllowedProgram::class, 'inf_allowed_program_id');
    }
}
