<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InfApprovalHistory extends Model
{
    protected $table = 'inf_approval_histories';

    protected $fillable = [
        'inf_id',
        'action_by_user_id',
        'old_status',
        'new_status',
        'remarks',
        'action_at',
    ];

    protected $casts = [
        'action_at' => 'datetime',
    ];

    public function inf()
    {
        return $this->belongsTo(Inf::class);
    }

    public function actionBy()
    {
        return $this->belongsTo(User::class, 'action_by_user_id');
    }
}
