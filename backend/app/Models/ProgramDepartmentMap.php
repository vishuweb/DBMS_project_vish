<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ProgramDepartmentMap extends Model
{
    use HasFactory;

    protected $table = 'program_department_map';

    protected $fillable = [
        'program_id',
        'department_id',
        'display_name',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function allowedPrograms()
    {
        return $this->hasMany(JnfAllowedProgram::class);
    }
}