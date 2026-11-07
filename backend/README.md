# CDC Portal — Backend (Laravel API)

REST API for the CDC recruitment portal. See the [root README](../README.md) for the full overview.

## Setup

Requires PHP 8.4+, Composer and MySQL 8.

```bash
composer install
cp .env.example .env        # set DB_* and MAIL_* values
php artisan key:generate
php artisan migrate --seed  # seeds the admin user
php artisan serve           # http://127.0.0.1:8000
```

## Layout

- `routes/api.php`: every endpoint, grouped into public, authenticated and admin-only
- `app/Http/Controllers/Api`: one controller per resource (JNF, INF, admin, alumni, PDF…)
- `app/Http/Middleware/EnsureRole.php`: server-side role check (`role:admin`)
- `app/Services`: PDF rendering, approval and audit emails, audit logging
- `pdf_parser/`: Python + Ollama brochure parser used for form auto-fill
