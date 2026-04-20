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

Route::get('/pdf/jnf/{id}', [PdfController::class, 'downloadJnf']);
Route::get('/pdf/inf/{id}', [PdfController::class, 'downloadInf']);
Route::get('/pdf/alumni/{id}', [PdfController::class, 'downloadAlumni']);

// PDF Auto-Fill Parser
Route::post('/parse-pdf', [PdfParseController::class, 'parse']);

// ── JNF Draft Save System ────────────────────────────────────────────────────
// Save/update draft (called on each step transition)
Route::post('/jnf-draft/save', [JnfDraftController::class, 'save']);
// Load existing draft for company (called on page load)
Route::get('/jnf-draft', [JnfDraftController::class, 'load']);
// Delete draft after successful final submission
Route::delete('/jnf-draft', [JnfDraftController::class, 'destroy']);
// ─────────────────────────────────────────────────────────────────────────────

// Generic temp drafts (survive refresh for JNF/INF wizard)
Route::post('/wizard-temp-draft', [FormTempDraftController::class, 'save']);
Route::get('/wizard-temp-draft', [FormTempDraftController::class, 'load']);
Route::delete('/wizard-temp-draft', [FormTempDraftController::class, 'destroy']);

Route::post('/companies', [CompanyController::class, 'store']);
Route::get('/profile', [ProfileController::class, 'show']);

Route::prefix('admin')->group(function () {
    Route::get('/stats', [AdminController::class, 'stats']);
    Route::get('/jnfs', [AdminController::class, 'jnfs']);
    Route::get('/infs', [AdminController::class, 'infs']);
    Route::put('/jnfs/{jnf}/status', [AdminController::class, 'updateJnfStatus']);
    Route::put('/infs/{inf}/status', [AdminController::class, 'updateInfStatus']);
});

Route::prefix('dashboard')->group(function () {
    Route::get('/jnfs', [DashboardController::class, 'jnfs']);
    Route::get('/infs', [DashboardController::class, 'infs']);
    Route::get('/stats', [DashboardController::class, 'stats']);
});

Route::get('/jnfs', [JnfController::class, 'index']);
Route::post('/jnfs', [JnfController::class, 'store']);
Route::post('/jnfs/wizard/draft', [JnfWizardController::class, 'store']);
Route::put('/jnfs/{jnf}/wizard/draft', [JnfWizardController::class, 'update']);
Route::post('/jnfs/{jnf}/duplicate', [JnfWizardController::class, 'duplicate']);
Route::post('/jnfs/{jnf}/finalize', [JnfController::class, 'finalize']);
Route::get('/jnfs/{jnf}', [JnfController::class, 'show']);
Route::put('/jnfs/{jnf}', [JnfController::class, 'update']);
Route::delete('/jnfs/{jnf}', [JnfController::class, 'destroy']);

Route::get('/infs', [InfController::class, 'index']);
Route::post('/infs', [InfController::class, 'store']);
Route::post('/infs/wizard/draft', [InfWizardController::class, 'store']);
Route::put('/infs/{inf}/wizard/draft', [InfWizardController::class, 'update']);
Route::post('/infs/{inf}/duplicate', [InfWizardController::class, 'duplicate']);
Route::post('/infs/{inf}/finalize', [InfController::class, 'finalize']);
Route::get('/infs/{inf}', [InfController::class, 'show']);
Route::put('/infs/{inf}', [InfController::class, 'update']);
Route::delete('/infs/{inf}', [InfController::class, 'destroy']);

Route::prefix('registration')->group(function () {
    Route::post('/send-otp', [RegistrationController::class, 'sendOtp']);
    Route::post('/verify-otp', [RegistrationController::class, 'verifyOtp']);
    Route::post('/save-draft', [RegistrationController::class, 'saveDraft']);
    Route::get('/draft', [RegistrationController::class, 'getDraft']);
    Route::post('/submit', [RegistrationController::class, 'submit']);
});

Route::post('/auth/login', [LoginController::class, 'login']);

Route::prefix('auth/forgot-password')->group(function () {
    Route::post('/send-otp', [ForgotPasswordController::class, 'sendOtp']);
    Route::post('/verify-otp', [ForgotPasswordController::class, 'verifyOtp']);
    Route::post('/reset-password', [ForgotPasswordController::class, 'resetPassword']);
});

// Alumni Mentorship Application Routes
Route::post('/alumni/apply', [AlumniController::class, 'store']);
Route::get('/alumni/applications', [AlumniController::class, 'index']);