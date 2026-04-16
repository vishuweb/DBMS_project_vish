<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class JnfAllowedGender extends Model
{
    use HasFactory;

    protected $fillable = [
        'jnf_id',
        'gender_code',
    ];

    public function jnf()
    {
        return $this->belongsTo(Jnf::class);
    }
}