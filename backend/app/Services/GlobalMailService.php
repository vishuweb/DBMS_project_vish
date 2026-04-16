<?php

namespace App\Services;

use App\Mail\GenericPortalMail;
use Illuminate\Support\Facades\Mail;

class GlobalMailService
{
    public function send(string $to, string $subject, string $body): void
    {
        Mail::to($to)->send(new GenericPortalMail($subject, $body));
    }
}