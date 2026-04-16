<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class JnfAllowedProgram extends Model
{
    use HasFactory;

    protected $fillable = [
        'jnf_id',
        'program_department_map_id',
    ];

    public function jnf()
    {
        return $this->belongsTo(Jnf::class);
    }

    public function programDepartmentMap()
    {
        return $this->belongsTo(ProgramDepartmentMap::class);
    }

    public function salaryDetail()
    {
        return $this->hasOne(JnfSalaryDetail::class, 'jnf_allowed_program_id');
    }
}