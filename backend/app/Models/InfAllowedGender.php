<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InfAllowedGender extends Model
{
    protected $table = 'inf_allowed_genders';

    protected $fillable = ['inf_id', 'gender_code'];

    public function inf()
    {
        return $this->belongsTo(Inf::class);
    }
}
