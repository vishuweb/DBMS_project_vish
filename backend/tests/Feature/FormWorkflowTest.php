<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Inf;
use App\Models\Jnf;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Job (JNF) and internship (INF) forms follow the same rules, so most tests run for both. */
class FormWorkflowTest extends TestCase
{
    use RefreshDatabase;

    /** What a recruiter might send to approve their own form. */
    private const FORGED = [
        'status' => 'approved',
        'submitted_at' => '2020-01-01',
        'approved_at' => '2020-01-01',
        'admin_notes' => 'Looks good',
        'rejection_reason' => 'none',
    ];

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
    }

    public static function forms(): array
    {
        return ['job form' => ['jnfs', Jnf::class], 'internship form' => ['infs', Inf::class]];
    }

    private function company(string $name = 'Example Ltd'): Company
    {
        return Company::create([
            'user_id' => User::factory()->create()->id,
            'company_name' => $name,
            'official_email' => 'hr@example.com',
            'website' => 'https://example.com',
            'industry' => 'Software',
            'company_type' => 'Private',
            'about_company' => 'An example company.',
            'headquarters_address' => '1 Example Road',
            'official_phone' => '+91 9000000001',
        ]);
    }

    private function admin(): User
    {
        $admin = User::factory()->create();
        $admin->forceFill(['role' => 'admin'])->save();

        return $admin;
    }

    private function formData(Company $company, array $changes = []): array
    {
        return array_merge(['company_id' => $company->id, 'designation' => 'Engineer', 'contact_name' => 'Asha Rao'], $changes);
    }

    private function assertNotApproved($form): void
    {
        $this->assertSame('submitted', $form->status);
        $this->assertNull($form->approved_at);
        $this->assertNull($form->approved_by);
        $this->assertNull($form->admin_notes);
        $this->assertTrue($form->submitted_at->isToday());
    }

    #[DataProvider('forms')]
    public function test_a_recruiter_cannot_create_an_approved_form(string $path, string $model): void
    {
        $company = $this->company();
        Sanctum::actingAs($company->user);

        $this->postJson("/api/$path", $this->formData($company, self::FORGED + ['approved_by' => $company->user_id]))->assertCreated();

        $this->assertNotApproved($model::sole());
    }

    #[DataProvider('forms')]
    public function test_a_recruiter_cannot_approve_a_form_while_submitting_it(string $path, string $model): void
    {
        $company = $this->company();
        $form = $model::create(['company_id' => $company->id, 'status' => 'draft']);
        Sanctum::actingAs($company->user);

        $this->postJson("/api/$path/{$form->id}/finalize", $this->formData($company, self::FORGED + ['approved_by' => $company->user_id]))->assertOk();

        $this->assertNotApproved($form->fresh());
    }

    #[DataProvider('forms')]
    public function test_a_recruiter_edits_drafts_but_not_workflow_fields(string $path, string $model): void
    {
        $company = $this->company();
        $other = $this->company('Other Ltd');
        $form = $model::create(['company_id' => $company->id, 'status' => 'draft']);
        Sanctum::actingAs($company->user);

        $this->putJson("/api/$path/{$form->id}", self::FORGED + ['designation' => 'Analyst', 'company_id' => $other->id])->assertOk();

        $form->refresh();
        $this->assertSame('Analyst', $form->designation);
        $this->assertSame('draft', $form->status);
        $this->assertNull($form->approved_at);
        $this->assertSame($company->id, $form->company_id);
    }

    #[DataProvider('forms')]
    public function test_a_submitted_or_approved_form_is_locked(string $path, string $model): void
    {
        $company = $this->company();
        Sanctum::actingAs($company->user);

        foreach (['submitted', 'approved', 'rejected'] as $status) {
            $form = $model::create(['company_id' => $company->id, 'status' => $status, 'designation' => 'Engineer']);
            $this->putJson("/api/$path/{$form->id}", ['designation' => 'Changed'])->assertUnprocessable();
            $this->postJson("/api/$path/{$form->id}/finalize", $this->formData($company))->assertUnprocessable();
            $this->assertSame('Engineer', $form->fresh()->designation);
        }
    }

    #[DataProvider('forms')]
    public function test_companies_cannot_reach_each_others_forms(string $path, string $model): void
    {
        $owner = $this->company();
        $form = $model::create(['company_id' => $owner->id, 'status' => 'draft']);
        $other = $this->company('Other Ltd');
        Sanctum::actingAs($other->user);
        $body = $this->formData($other);

        $this->getJson("/api/$path/{$form->id}")->assertForbidden();
        $this->putJson("/api/$path/{$form->id}", $body)->assertForbidden();
        $this->postJson("/api/$path/{$form->id}/finalize", $body)->assertForbidden();
        $this->postJson("/api/$path/{$form->id}/duplicate", $body)->assertForbidden();
        $this->deleteJson("/api/$path/{$form->id}", $body)->assertForbidden();
        $this->getJson("/api/$path")->assertOk()->assertJsonCount(0);
        $this->getJson('/api/pdf/'.rtrim($path, 's')."/{$form->id}")->assertForbidden();
    }

    #[DataProvider('forms')]
    public function test_only_an_admin_can_approve(string $path, string $model): void
    {
        $company = $this->company();
        $form = $model::create(['company_id' => $company->id, 'status' => 'submitted']);
        $url = "/api/admin/$path/{$form->id}/status";

        $this->putJson($url, ['status' => 'approved'])->assertUnauthorized();
        Sanctum::actingAs($company->user);
        $this->putJson($url, ['status' => 'approved'])->assertForbidden();

        $admin = $this->admin();
        Sanctum::actingAs($admin);
        $this->putJson($url, ['status' => 'approved'])->assertOk();
        $form->refresh();
        $this->assertSame('approved', $form->status);
        $this->assertSame($admin->id, $form->approved_by);
        $this->assertDatabaseHas('audit_logs', ['user_id' => $admin->id]);
    }

    public function test_the_brochure_parser_receives_plain_arguments(): void
    {
        Storage::fake('local');
        Process::fake(['*' => Process::result('{"designation": "Engineer"}')]);
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/parse-pdf', [
            'file' => UploadedFile::fake()->create('brochure.pdf', 10, 'application/pdf'),
            'form_type' => 'jnf',
        ])->assertOk()->assertJsonPath('data.designation', 'Engineer');

        Process::assertRan(fn ($process) => is_array($process->command) && end($process->command) === 'jnf');
        $this->assertSame([], Storage::disk('local')->allFiles());
    }

    public function test_parser_errors_do_not_leak_details(): void
    {
        Storage::fake('local');
        Process::fake(['*' => Process::result('Traceback: C:\\secret\\path')]);
        Sanctum::actingAs(User::factory()->create());

        $response = $this->postJson('/api/parse-pdf', ['file' => UploadedFile::fake()->create('b.pdf', 10, 'application/pdf')]);

        $response->assertServerError();
        $this->assertStringNotContainsString('secret', $response->getContent());
    }
}
