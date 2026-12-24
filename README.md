# CDC Recruitment Portal

A web portal for a university placement office. Recruiters register their company and submit job (JNF) and internship (INF) notification forms; the placement team reviews, approves, rejects or returns them.

Built by six students as the Database Management Systems course project (Group 6) at IIT (ISM) Dhanbad, for the workflow of its Career Development Centre (CDC). It is a course project, not an official CDC service.

[![CI](https://github.com/vishuweb/DBMS_project_vish/actions/workflows/ci.yml/badge.svg)](https://github.com/vishuweb/DBMS_project_vish/actions/workflows/ci.yml)

## What it does

**Recruiters**
- Register with an emailed one-time code, then fill in company and contact details. The form is saved as a draft along the way, without the password.
- Create JNFs and INFs in a multi-step wizard with saved drafts, duplicate earlier forms, and download them as PDFs.
- Optionally upload a PDF brochure to pre-fill the wizard, using a language model that runs locally through Ollama.
- Ask for changes after submitting. A submitted form is otherwise locked.

**Administrators**
- Review submitted forms, approve, reject or return them with notes, and answer change requests.
- See an audit log of form changes, and export it as JSON.
- Export company details to Excel, and view alumni applications.

## How it works

```mermaid
flowchart LR
    UI["Next.js frontend<br/>TypeScript, MUI"] -->|"JSON + bearer token"| API["Laravel API<br/>validation, roles, ownership"]
    API --> DB[("MySQL")]
    API --> PDF["Dompdf<br/>form PDFs"]
    API --> Mail["SMTP<br/>codes and notices"]
    API -->|"runs for each upload"| Parser["Python parser<br/>PyMuPDF"]
    Parser --> LLM["Ollama<br/>local model"]
```

| Part | Technology |
|---|---|
| Frontend | Next.js 16, React, TypeScript, Material UI, Axios |
| API | PHP 8.4, Laravel 13, Sanctum, Eloquent |
| Database | MySQL 8 or MariaDB (tests use in-memory SQLite; CI repeats them on MariaDB) |
| Brochure parser | Python, PyMuPDF, Ollama (`qwen2.5:7b` by default) |

### Life of a form

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> submitted: recruiter submits
    submitted --> approved: admin
    submitted --> rejected: admin
    submitted --> reverted: admin returns it
    reverted --> submitted: recruiter fixes and resubmits
```

## Database

38 migrations define the schema. The main tables are below; INFs have the same child tables as JNFs, with stipends in place of salaries.

```mermaid
erDiagram
    users ||--o| companies : owns
    companies ||--o{ company_contacts : has
    companies ||--o{ jnfs : submits
    companies ||--o{ infs : submits
    users |o--o{ jnfs : approves
    users |o--o{ infs : approves
    jnfs ||--o| eligibility_rules : has
    jnfs ||--o{ jnf_allowed_programs : "is open to"
    jnfs ||--o{ selection_rounds : has
    jnfs ||--o{ approval_history : records
    jnf_allowed_programs ||--o{ jnf_salary_details : pays
    programs ||--o{ program_department_map : offers
    departments ||--o{ program_department_map : offers
    program_department_map ||--o{ jnf_allowed_programs : "is chosen in"
```

`registration_drafts` and `email_verification_otps` are linked by email address, because they exist before the account does. `audit_logs` can point to either kind of form.

## Security

The server enforces every rule here; the frontend's role checks only decide what to show.

- **Email codes** expire after 5 minutes, allow 5 attempts, work once, and only for the purpose they were sent for (registration or password reset).
- **Proof token:** a correct code returns a random token that the next step must send back. Knowing that someone's email was just verified is not enough to reset their password, read their draft or register as them. Codes and tokens are stored as hashes.
- **Accounts are not revealed:** login, password reset and registration answer the same way whether or not an email has an account.
- **Rate limits** apply to login, sending codes and checking codes.
- **Sessions** expire after 8 hours by default, and a password reset ends all of them.
- **Ownership:** recruiters can only reach their own company's forms.
- **Workflow fields** such as status, approval and review notes are never accepted from a form request. Recruiters can edit only draft or returned forms.
- **Errors** are logged on the server and never sent to the browser in detail.

## Run it locally

You need PHP 8.4 with Composer, Node.js 20.9 or newer, and MySQL 8. For brochure auto-fill you also need Python 3.10+ and [Ollama](https://ollama.com).

**1. API**

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

In `.env`, set the `DB_*` values for an empty MySQL database, `ADMIN_EMAIL`, and an `ADMIN_PASSWORD` of at least 12 characters. Set `MAIL_MAILER=log` to write emails, including the codes, to `storage/logs/laravel.log` instead of sending them. Then:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

**2. Frontend**, in a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Register as a recruiter, or sign in with the admin account you set.

**3. Brochure auto-fill (optional)**

```bash
python -m venv venv
venv/bin/pip install -r requirements.txt    # Windows: venv\Scripts\pip
ollama pull qwen2.5:7b
```

Set `PYTHON_BIN` in `backend/.env` to the full path of that environment's Python.

### Settings

| Variable (`backend/.env`) | Purpose |
|---|---|
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seeder. There is no default password. |
| `SANCTUM_TOKEN_EXPIRATION` | Minutes until a login expires (default 480) |
| `PYTHON_BIN` | Python used by the brochure parser |
| `OLLAMA_BASE_URL`, `OLLAMA_MODEL` | Local model server and model |

The frontend needs only `NEXT_PUBLIC_API_URL`, the API address including `/api`.

### Upgrading an existing installation

`php artisan migrate` removes passwords that older versions saved in registration drafts, and clears unused email codes. Change any password that was set by the old seeder: running the seeder again does not change an existing account's password.

## API

58 endpoints under `/api`, defined in [`backend/routes/api.php`](backend/routes/api.php). INF endpoints mirror the JNF ones.

| Method and path | Purpose | Access |
|---|---|---|
| `POST /auth/login`, `POST /auth/logout`, `GET /auth/user` | Session | Login is public |
| `POST /auth/forgot-password/{send-otp, verify-otp, reset-password}` | Password reset | Public, rate limited |
| `POST /registration/{send-otp, verify-otp, save-draft, submit}` | Recruiter sign-up | Public, rate limited |
| `POST /alumni/apply` | Alumni application | Public, rate limited |
| `GET`, `POST /jnfs` | List and create forms | Own company |
| `GET`, `PUT`, `DELETE /jnfs/{id}` | One form | Own company |
| `POST /jnfs/{id}/{finalize, duplicate, request-changes}` | Submit, copy, ask for changes | Own company |
| `POST /jnfs/wizard/draft`, `PUT /jnfs/{id}/wizard/draft` | Save wizard progress | Own company |
| `GET /pdf/jnf/{id}` | Download as PDF | Own company |
| `POST /parse-pdf` | Read a brochure | Signed in |
| `PUT /admin/jnfs/{id}/status` | Approve, reject or return | Admin |
| `PUT /admin/jnfs/{id}/change-request` | Answer a change request | Admin |
| `GET /admin/{stats, companies, jnfs, infs, change-requests, audit-logs}` | Review and reporting | Admin |

## Tests

```bash
cd backend && php artisan test      # 26 tests, no MySQL needed
cd frontend && npm run build && npx tsc --noEmit
```

The API tests cover email codes and proof tokens, password reset, drafts, rate limits, session expiry, registration, form ownership, locked forms, forged workflow fields and admin-only approval. CI runs all of the commands above.

## Limitations

- The frontend has no automated tests, and `npm run lint` still reports older issues, mostly `any` types.
- Tests run on SQLite and MariaDB 10.4, not on MySQL 8 itself.
- The login token is kept in the browser's local storage, so a cross-site scripting bug could expose it.
- Emails are sent during the request, so a slow mail server slows the page. It could also hint at whether an address has an account.
- Admin lists are not paginated.
- Two forms submitted at the same moment can be given the same form code. The database rejects the second, which then has to be submitted again.
- The `xlsx` package used for the Excel export has a known advisory with no fixed version on npm. The portal only writes spreadsheets with it and never opens uploaded ones.
- Brochure auto-fill can misread a document, so recruiters must check the result.

## Team

Disha Narang, Mannan Golchha, Shivansh Gautam, Sanket Singhal, Vishal Kannaujiya and Yash Jha.

The December 2026 security fixes, their tests and this README were written with the help of an AI coding assistant.
