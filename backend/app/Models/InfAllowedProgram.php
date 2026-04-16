<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InfAllowedProgram extends Model
{
    protected $table = 'inf_allowed_programs';

    protected $fillable = [
        'inf_id',
        'program_department_map_id',
        'display_name',
    ];

    public function inf()
    {
        return $this->belongsTo(Inf::class);
    }

    public function stipendDetail()
    {
        return $this->hasOne(InfStipendDetail::class);
    }
}
