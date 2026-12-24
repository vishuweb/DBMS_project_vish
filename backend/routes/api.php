<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\JnfController;
use App\Http\Controllers\Api\InfController;
use App\Http\Controllers\Api\RegistrationController;
use App\Http\Controllers\Api\LoginController;
use App\Http\Controllers\Api\ForgotPasswordController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AlumniController;
use App\Http\Controllers\Api\PdfController;
use App\Http\Controllers\Api\PdfParseController;
use App\Http\Controllers\Api\JnfDraftController;
use App\Http\Controllers\Api\JnfWizardController;
use App\Http\Controllers\Api\InfWizardController;
use App\Http\Controllers\Api\FormTempDraftController;
use App\Http\Controllers\Api\AuditLogController;

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║  PUBLIC ROUTES — no authentication required                               ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// Authentication
Route::post('/auth/login', [LoginController::class, 'login'])->middleware('throttle:login');

Route::prefix('auth/forgot-password')->group(function () {
    Route::post('/send-otp', [ForgotPasswordController::class, 'sendOtp'])->middleware('throttle:otp-send');
    Route::post('/verify-otp', [ForgotPasswordController::class, 'verifyOtp'])->middleware('throttle:otp-verify');
    Route::post('/reset-password', [ForgotPasswordController::class, 'resetPassword'])->middleware('throttle:otp-verify');
});

// Registration (recruiter self-signup)
Route::prefix('registration')->group(function () {
    Route::post('/send-otp', [RegistrationController::class, 'sendOtp'])->middleware('throttle:otp-send');
    Route::post('/verify-otp', [RegistrationController::class, 'verifyOtp'])->middleware('throttle:otp-verify');
    Route::post('/save-draft', [RegistrationController::class, 'saveDraft'])->middleware('throttle:60,1');
    Route::post('/submit', [RegistrationController::class, 'submit'])->middleware('throttle:10,1');
});

// Alumni application (public submission)
Route::post('/alumni/apply', [AlumniController::class, 'store'])->middleware('throttle:10,1');


// ╔════════════════════════════════════════════════════════════════════════════╗
// ║  AUTHENTICATED ROUTES — require valid Sanctum token/session               ║
// ╚════════════════════════════════════════════════════════════════════════════╝

Route::middleware('auth:sanctum')->group(function () {

    // ── Auth Endpoints ───────────────────────────────────────────────────────
    Route::post('/auth/logout', [LoginController::class, 'logout']);
    Route::get('/auth/user', [LoginController::class, 'user']);

    // ── Profile ──────────────────────────────────────────────────────────────
    Route::get('/profile', [ProfileController::class, 'show']);

    // ── Companies ────────────────────────────────────────────────────────────
    Route::post('/companies', [CompanyController::class, 'store']);

    // ── Dashboard (recruiter view — scoped to authenticated user's company) ─
    Route::prefix('dashboard')->group(function () {
        Route::get('/jnfs', [DashboardController::class, 'jnfs']);
        Route::get('/infs', [DashboardController::class, 'infs']);
        Route::get('/stats', [DashboardController::class, 'stats']);
    });

    // ── JNF Routes ───────────────────────────────────────────────────────────
    Route::get('/jnfs', [JnfController::class, 'index']);
    Route::post('/jnfs', [JnfController::class, 'store']);
    Route::post('/jnfs/wizard/draft', [JnfWizardController::class, 'store']);
    Route::put('/jnfs/{jnf}/wizard/draft', [JnfWizardController::class, 'update']);
    Route::post('/jnfs/{jnf}/duplicate', [JnfWizardController::class, 'duplicate']);
    Route::post('/jnfs/{jnf}/finalize', [JnfController::class, 'finalize']);
    Route::post('/jnfs/{jnf}/request-changes', [JnfController::class, 'requestChanges']);
    Route::get('/jnfs/{jnf}', [JnfController::class, 'show']);
    Route::put('/jnfs/{jnf}', [JnfController::class, 'update']);
    Route::delete('/jnfs/{jnf}', [JnfController::class, 'destroy']);

    // ── INF Routes ───────────────────────────────────────────────────────────
    Route::get('/infs', [InfController::class, 'index']);
    Route::post('/infs', [InfController::class, 'store']);
    Route::post('/infs/wizard/draft', [InfWizardController::class, 'store']);
    Route::put('/infs/{inf}/wizard/draft', [InfWizardController::class, 'update']);
    Route::post('/infs/{inf}/duplicate', [InfWizardController::class, 'duplicate']);
    Route::post('/infs/{inf}/finalize', [InfController::class, 'finalize']);
    Route::post('/infs/{inf}/request-changes', [InfController::class, 'requestChanges']);
    Route::get('/infs/{inf}', [InfController::class, 'show']);
    Route::put('/infs/{inf}', [InfController::class, 'update']);
    Route::delete('/infs/{inf}', [InfController::class, 'destroy']);

    // ── JNF Draft Save System ────────────────────────────────────────────────
    Route::post('/jnf-draft/save', [JnfDraftController::class, 'save']);
    Route::get('/jnf-draft', [JnfDraftController::class, 'load']);
    Route::delete('/jnf-draft', [JnfDraftController::class, 'destroy']);

    // ── Generic Temp Drafts (JNF/INF wizard refresh survival) ────────────────
    Route::post('/wizard-temp-draft', [FormTempDraftController::class, 'save']);
    Route::get('/wizard-temp-draft', [FormTempDraftController::class, 'load']);
    Route::delete('/wizard-temp-draft', [FormTempDraftController::class, 'destroy']);

    // ── PDF Downloads ────────────────────────────────────────────────────────
    Route::get('/pdf/jnf/{id}', [PdfController::class, 'downloadJnf']);
    Route::get('/pdf/inf/{id}', [PdfController::class, 'downloadInf']);

    // ── PDF Auto-Fill Parser ─────────────────────────────────────────────────
    Route::post('/parse-pdf', [PdfParseController::class, 'parse'])->middleware('throttle:10,1');


    // ╔════════════════════════════════════════════════════════════════════════╗
    // ║  ADMIN-ONLY ROUTES — require 'admin' role                             ║
    // ╚════════════════════════════════════════════════════════════════════════╝

    Route::middleware('role:admin')->group(function () {

        Route::prefix('admin')->group(function () {
            Route::get('/stats', [AdminController::class, 'stats']);
            Route::get('/companies', [AdminController::class, 'companies']);
            Route::get('/jnfs', [AdminController::class, 'jnfs']);
            Route::get('/infs', [AdminController::class, 'infs']);
            Route::put('/jnfs/{jnf}/status', [AdminController::class, 'updateJnfStatus']);
            Route::put('/infs/{inf}/status', [AdminController::class, 'updateInfStatus']);
            Route::put('/jnfs/{jnf}/change-request', [AdminController::class, 'handleJnfChangeRequest']);
            Route::put('/infs/{inf}/change-request', [AdminController::class, 'handleInfChangeRequest']);

            // Change requests summary (count + items for the dashboard dropdown)
            Route::get('/change-requests', [AdminController::class, 'changeRequests']);

            // Audit logs — listing and JSON export
            Route::get('/audit-logs', [AuditLogController::class, 'index']);
            Route::get('/audit-logs/export', [AuditLogController::class, 'export']);
        });

        // Alumni applications list (admin-only)
        Route::get('/alumni/applications', [AlumniController::class, 'index']);
        // Alumni PDFs contain applicants' personal details — admin-only
        Route::get('/pdf/alumni/{id}', [PdfController::class, 'downloadAlumni']);
    });
});