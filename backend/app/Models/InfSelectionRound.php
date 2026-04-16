<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InfSelectionRound extends Model
{
    protected $table = 'inf_selection_rounds';

    protected $fillable = [
        'inf_id',
        'round_order',
        'round_type',
        'mode',
        'duration_minutes',
        'description',
    ];

    public function inf()
    {
        return $this->belongsTo(Inf::class);
    }
}
