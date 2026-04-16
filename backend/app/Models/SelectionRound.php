<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class SelectionRound extends Model
{
    use HasFactory;

    protected $fillable = [
        'jnf_id',
        'round_order',
        'round_type',
        'mode',
        'description',
        'tentative_date',
        'duration_minutes',
        'is_elimination_round',
    ];

    protected $casts = [
        'tentative_date' => 'datetime',
        'is_elimination_round' => 'boolean',
    ];

    public function jnf()
    {
        return $this->belongsTo(Jnf::class);
    }
}