<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class JnfAttachment extends Model
{
    use HasFactory;

    protected $fillable = [
        'jnf_id',
        'file_type',
        'original_name',
        'stored_name',
        'file_path',
        'mime_type',
        'file_size',
        'uploaded_at',
    ];

    protected $casts = [
        'uploaded_at' => 'datetime',
    ];

    public function jnf()
    {
        return $this->belongsTo(Jnf::class);
    }
}