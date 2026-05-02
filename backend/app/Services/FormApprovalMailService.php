<?php

namespace App\Services;

use App\Mail\AuditChangeNotificationMail;
use App\Models\Company;
use App\Models\Inf;
use App\Models\Jnf;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class FormApprovalMailService
{
    public function __construct(
        private GlobalMailService $mail
    ) {}

    // ── Audit Change Notifications ───────────────────────────────────────────

    /**
     * Send a change notification email to both the recruiter and all admins.
     * Called after DB commit — safe to use for any status/field change event.
     */
    public function notifyChangeEvent(
        string $formType,
        Model  $form,
        string $actionContext,
        array  $changes,
        ?User  $changedBy = null
    ): void {
        $form->loadMissing('company.user');
        $company   = $form->company;
        $formCode  = $formType === 'jnf'
            ? ($form->jnf_code ?? '#' . $form->id)
            : ($form->inf_code ?? '#' . $form->id);
        $companyName = $company?->company_name ?? 'Unknown Company';
        $changedByName = $changedBy?->name ?? 'System';
        $changedByRole = $changedBy?->role ?? 'system';
        $changedAt     = now()->format('d M Y, h:i A');

        $mailable = new AuditChangeNotificationMail(
            strtoupper($formType),
            $formCode,
            $companyName,
            $actionContext,
            $changes,
            $changedByName,
            $changedByRole,
            $changedAt
        );

        // Send to recruiter (company email)
        $recruiterEmail = $this->resolveCompanyEmail($company);
        if ($recruiterEmail) {
            try {
                Mail::to($recruiterEmail)->send(clone $mailable);
            } catch (\Throwable $e) {
                Log::error('Audit notification to recruiter failed', [
                    'email' => $recruiterEmail, 'error' => $e->getMessage(),
                ]);
            }
        }

        // Send to all admin users
        $adminEmails = $this->resolveAdminEmails();
        foreach ($adminEmails as $adminEmail) {
            try {
                Mail::to($adminEmail)->send(clone $mailable);
            } catch (\Throwable $e) {
                Log::error('Audit notification to admin failed', [
                    'email' => $adminEmail, 'error' => $e->getMessage(),
                ]);
            }
        }
    }

    /**
     * Get all admin user email addresses.
     */
    private function resolveAdminEmails(): array
    {
        return User::where('role', 'admin')
            ->whereNotNull('email')
            ->pluck('email')
            ->filter(fn($e) => filter_var($e, FILTER_VALIDATE_EMAIL))
            ->values()
            ->toArray();
    }

    public function notifyCompanyOfJnfApproval(Jnf $jnf): void
    {
        $jnf->loadMissing('company.user');
        $to = $this->resolveCompanyEmail($jnf->company);
        if (! $to) {
            Log::warning('JNF approval email skipped: no valid company or user email', ['jnf_id' => $jnf->id]);

            return;
        }

        $code = $jnf->jnf_code ? (string) $jnf->jnf_code : ('ID '.$jnf->id);
        $role = $jnf->designation ? (string) $jnf->designation : 'your role';

        $subject = 'Your JNF has been accepted by the CDC — IIT (ISM) Dhanbad';
        $body = "Dear {$this->greetingName($jnf->company)},\n\n"
            ."Your Job Notification Form (JNF) {$code} ({$role}) has been accepted by the Career Development Cell (CDC), IIT (ISM) Dhanbad.\n\n"
            ."Regards,\n"
            ."Career Development Cell\n"
            .'IIT (ISM) Dhanbad';

        $this->mail->send($to, $subject, $body);
    }

    public function notifyCompanyOfInfApproval(Inf $inf): void
    {
        $inf->loadMissing('company.user');
        $to = $this->resolveCompanyEmail($inf->company);
        if (! $to) {
            Log::warning('INF approval email skipped: no valid company or user email', ['inf_id' => $inf->id]);

            return;
        }

        $code = $inf->inf_code ? (string) $inf->inf_code : ('ID '.$inf->id);
        $role = $inf->designation ? (string) $inf->designation : 'your internship';

        $subject = 'Your INF has been accepted by the CDC — IIT (ISM) Dhanbad';
        $body = "Dear {$this->greetingName($inf->company)},\n\n"
            ."Your Internship Notification Form (INF) {$code} ({$role}) has been accepted by the Career Development Cell (CDC), IIT (ISM) Dhanbad.\n\n"
            ."Regards,\n"
            ."Career Development Cell\n"
            .'IIT (ISM) Dhanbad';

        $this->mail->send($to, $subject, $body);
    }

    /**
     * CDC asked the company to revise and resubmit (status → reverted).
     */
    public function notifyCompanyOfJnfChangesRequested(Jnf $jnf, string $feedback): void
    {
        $jnf->loadMissing('company.user');
        $to = $this->resolveCompanyEmail($jnf->company);
        if (! $to) {
            Log::warning('JNF changes-requested email skipped: no valid company or user email', ['jnf_id' => $jnf->id]);

            return;
        }

        $code = $jnf->jnf_code ? (string) $jnf->jnf_code : ('ID '.$jnf->id);
        $role = $jnf->designation ? (string) $jnf->designation : 'your role';
        $feedback = trim($feedback);

        $subject = 'CDC feedback on your JNF — please revise and resubmit — IIT (ISM) Dhanbad';
        $body = "Dear {$this->greetingName($jnf->company)},\n\n"
            ."The Career Development Cell (CDC), IIT (ISM) Dhanbad has reviewed your Job Notification Form (JNF) {$code} ({$role}) and requests the following changes before it can proceed:\n\n"
            ."{$feedback}\n\n"
            ."Please sign in to the CDC portal, update your JNF, and submit it again for review.\n\n"
            ."Regards,\n"
            ."Career Development Cell\n"
            .'IIT (ISM) Dhanbad';

        $this->mail->send($to, $subject, $body);
    }

    public function notifyCompanyOfInfChangesRequested(Inf $inf, string $feedback): void
    {
        $inf->loadMissing('company.user');
        $to = $this->resolveCompanyEmail($inf->company);
        if (! $to) {
            Log::warning('INF changes-requested email skipped: no valid company or user email', ['inf_id' => $inf->id]);

            return;
        }

        $code = $inf->inf_code ? (string) $inf->inf_code : ('ID '.$inf->id);
        $role = $inf->designation ? (string) $inf->designation : 'your internship';
        $feedback = trim($feedback);

        $subject = 'CDC feedback on your INF — please revise and resubmit — IIT (ISM) Dhanbad';
        $body = "Dear {$this->greetingName($inf->company)},\n\n"
            ."The Career Development Cell (CDC), IIT (ISM) Dhanbad has reviewed your Internship Notification Form (INF) {$code} ({$role}) and requests the following changes before it can proceed:\n\n"
            ."{$feedback}\n\n"
            ."Please sign in to the CDC portal, update your INF, and submit it again for review.\n\n"
            ."Regards,\n"
            ."Career Development Cell\n"
            .'IIT (ISM) Dhanbad';

        $this->mail->send($to, $subject, $body);
    }

    /**
     * CDC rejected the form (status → rejected).
     */
    public function notifyCompanyOfJnfRejection(Jnf $jnf, string $reason): void
    {
        $jnf->loadMissing('company.user');
        $to = $this->resolveCompanyEmail($jnf->company);
        if (! $to) {
            Log::warning('JNF rejection email skipped: no valid company or user email', ['jnf_id' => $jnf->id]);

            return;
        }

        $code = $jnf->jnf_code ? (string) $jnf->jnf_code : ('ID '.$jnf->id);
        $role = $jnf->designation ? (string) $jnf->designation : 'your role';
        $reason = trim($reason);

        $subject = 'Update on your JNF — IIT (ISM) Dhanbad CDC';
        $body = "Dear {$this->greetingName($jnf->company)},\n\n"
            ."The Career Development Cell (CDC), IIT (ISM) Dhanbad has reviewed your Job Notification Form (JNF) {$code} ({$role}). Unfortunately, this submission has not been approved at this time.\n\n"
            ."Reason / feedback from CDC:\n{$reason}\n\n"
            ."If you have questions, please contact the CDC office. You may also submit a revised JNF in a future cycle if applicable.\n\n"
            ."Regards,\n"
            ."Career Development Cell\n"
            .'IIT (ISM) Dhanbad';

        $this->mail->send($to, $subject, $body);
    }

    public function notifyCompanyOfInfRejection(Inf $inf, string $reason): void
    {
        $inf->loadMissing('company.user');
        $to = $this->resolveCompanyEmail($inf->company);
        if (! $to) {
            Log::warning('INF rejection email skipped: no valid company or user email', ['inf_id' => $inf->id]);

            return;
        }

        $code = $inf->inf_code ? (string) $inf->inf_code : ('ID '.$inf->id);
        $role = $inf->designation ? (string) $inf->designation : 'your internship';
        $reason = trim($reason);

        $subject = 'Update on your INF — IIT (ISM) Dhanbad CDC';
        $body = "Dear {$this->greetingName($inf->company)},\n\n"
            ."The Career Development Cell (CDC), IIT (ISM) Dhanbad has reviewed your Internship Notification Form (INF) {$code} ({$role}). Unfortunately, this submission has not been approved at this time.\n\n"
            ."Reason / feedback from CDC:\n{$reason}\n\n"
            ."If you have questions, please contact the CDC office. You may also submit a revised INF in a future cycle if applicable.\n\n"
            ."Regards,\n"
            ."Career Development Cell\n"
            .'IIT (ISM) Dhanbad';

        $this->mail->send($to, $subject, $body);
    }

    private function greetingName(?Company $company): string
    {
        if ($company && $company->company_name) {
            return $company->company_name;
        }

        return 'team';
    }

    private function resolveCompanyEmail(?Company $company): ?string
    {
        if (! $company) {
            return null;
        }

        $official = $company->official_email;
        if (is_string($official) && filter_var($official, FILTER_VALIDATE_EMAIL)) {
            return $official;
        }

        $company->loadMissing('user');
        $userEmail = $company->user?->email;
        if (is_string($userEmail) && filter_var($userEmail, FILTER_VALIDATE_EMAIL)) {
            return $userEmail;
        }

        return null;
    }
}
