<?php

namespace App\Providers;

use App\Services\EmailOtpService;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $email = function (Request $request): string {
            $value = $request->input('email');

            return is_string($value) ? EmailOtpService::normalizeEmail($value) : '';
        };

        RateLimiter::for('login', fn (Request $request) => [
            Limit::perMinute(5)->by('login:'.$email($request).'|'.$request->ip()),
            Limit::perMinute(30)->by('login-ip:'.$request->ip()),
        ]);

        // Each code allows a few guesses, so limiting codes per email limits guesses too.
        RateLimiter::for('otp-send', fn (Request $request) => [
            Limit::perHour(5)->by('otp-send:'.$email($request)),
            Limit::perHour(20)->by('otp-send-ip:'.$request->ip()),
        ]);

        RateLimiter::for('otp-verify', fn (Request $request) => Limit::perMinute(10)->by('otp-verify:'.$request->ip()));
    }
}
