<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Enable Sanctum's stateful SPA authentication for API routes
        $middleware->statefulApi();

        // Exclude all API routes from CSRF verification.
        // statefulApi() applies the web middleware (including CSRF) to API
        // routes from stateful domains, but every API request already carries
        // a Bearer token for authentication, making CSRF redundant.
        $middleware->validateCsrfTokens(except: [
            'api/*',
        ]);

        // Register route-level middleware aliases
        $middleware->alias([
            'role' => \App\Http\Middleware\EnsureRole::class,
        ]);

        // For API requests, return a 401 JSON response instead of trying
        // to redirect to a non-existent 'login' route.
        Authenticate::redirectUsing(function (Request $request) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return null; // triggers 401 Unauthenticated JSON response
            }
        });
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();