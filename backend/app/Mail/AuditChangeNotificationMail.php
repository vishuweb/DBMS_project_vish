<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Bus\Queueable;
use Illuminate\Queue\SerializesModels;

/**
 * Reusable mailable for sending audit/change notification emails.
 * Includes a table of old vs new values, who changed it, and when.
 */
class AuditChangeNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $formType;      // 'JNF' or 'INF'
    public string $formCode;      // e.g. 'JNF-2026-001'
    public string $companyName;
    public string $actionContext; // e.g. 'Status Changed', 'Form Updated'
    public array  $changes;       // [{field, old, new}, ...]
    public string $changedByName;
    public string $changedByRole;
    public string $changedAt;

    public function __construct(
        string $formType,
        string $formCode,
        string $companyName,
        string $actionContext,
        array  $changes,
        string $changedByName,
        string $changedByRole,
        string $changedAt
    ) {
        $this->formType      = $formType;
        $this->formCode      = $formCode;
        $this->companyName   = $companyName;
        $this->actionContext = $actionContext;
        $this->changes       = $changes;
        $this->changedByName = $changedByName;
        $this->changedByRole = $changedByRole;
        $this->changedAt     = $changedAt;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "{$this->formType} {$this->formCode} — {$this->actionContext} — CDC Portal"
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.audit-change-notification'
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
