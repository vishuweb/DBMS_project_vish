# 🎓 Career Development Centre (CDC) Portal

[![Laravel](https://img.shields.io/badge/Laravel-13.0-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Ollama](https://img.shields.io/badge/Ollama-AI_Parser-OT3?style=for-the-badge&logo=ollama&logoColor=white)](https://ollama.com)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com)

An enterprise-grade, decoupled Recruitment and Internship Portal designed for the **Career Development Centre (CDC) at IIT (ISM) Dhanbad**. This platform streamlines interaction between recruiters and the placement administration, enabling interactive job/internship form submissions, real-time validations, automated PDF generation, and an **LLM-powered PDF parsing pipeline** for automated form autofill.

---

## 📌 Table of Contents
1. [Problem Statement](#-problem-statement)
2. [Key Features](#-key-features)
3. [Tech Stack](#-tech-stack)
4. [System Architecture](#-system-architecture)
5. [Folder Structure](#-folder-structure)
6. [Installation & Local Setup](#-installation--local-setup)
7. [Usage & User Flows](#-usage--user-flows)
8. [API Documentation](#-api-documentation)
9. [Security Model](#-security-model)
10. [Roadmap](#-roadmap)
11. [Contributors & Contact](#-contributors--contact)

---

## 🔍 Problem Statement

University placement offices handle hundreds of **Job Notification Forms (JNFs)** and **Internship Notification Forms (INFs)** from diverse organizations annually. Traditional workflows involve tedious manual entry, offline PDF exchanges, email verification delays, and fragmented spreadsheet tracking. 

This project solves these issues by providing a **centralized, role-based web application** that:
- Accelerates job postings through structured, multi-step wizards.
- Automates data capture from corporate recruitment brochures using a local LLM parser.
- Coordinates approval workflows between recruiters and placement administrators.
- Exports formatted company rosters instantly for campus-wide coordination.

---

##  Key Features

*   **Multi-Role Workspace**: Dedicated portals for **Recruiters** (to create, manage, and clone job listings) and **Admins** (to review, approve, reject, and monitor corporate profiles).
*   **Wizard-Based Forms**: Intuitive, step-by-step forms for **JNFs** (Full-time jobs) and **INFs** (Internships) with real-time Zod-driven client validation and database-backed step persistence.
*   **AI-Powered PDF Auto-Fill**: Recruiters can upload existing placement brochures. The system extracts raw text via `PyMuPDF` and uses a local **Ollama** model (`qwen2.5:7b`) to map raw prose into structured JSON, automatically pre-filling the wizard.
*   **Resilient Draft Engine**: A background auto-save system that stores intermediate form drafts locally and on the server, ensuring users do not lose progress on network disruptions or page refreshes.
*   **Dynamic PDF Generation**: Instantly renders submission-ready JNF/INF documents from database models to clean PDFs using backend Blade-rendered print layouts.
*   **Administrative Dashboard**: Tools for placement admins to view active company queues, write review notes, toggle approval statuses, and export database tables directly into Excel files (`.xlsx`).
*   **OTP Verification**: Email verification via timed One-Time Passwords (OTPs) during recruiter registration and password recovery.

---

##  Tech Stack

### Frontend (Client SPA)
- **Framework**: Next.js 16.2 (App Router)
- **Language**: TypeScript 5.0
- **UI & Theme**: Material-UI (MUI) v7.3 with Emotion (CSS-in-JS)
- **State & Forms**: React Context API, custom hooks, and Zod/Yup validators
- **HTTP Client**: Axios (configured with request/response interceptors)
- **Utilities**: `xlsx` (Excel generation), `framer-motion` (animations)

### Backend (REST API Server)
- **Framework**: Laravel 13.0
- **Language**: PHP 8.4+
- **Database ORM**: Eloquent ORM (MySQL 8.0+)
- **Security**: Laravel Sanctum (Token authentication framework)
- **PDF Compiler**: `barryvdh/laravel-dompdf` (HTML-to-PDF compiler)
- **Log Management**: Laravel Pail (Real-time command-line log monitoring)
- **Testing**: PHPUnit 12.5

### AI Parsing Service
- **Environment**: Python 3.10+
- **Extraction**: PyMuPDF (`fitz`)
- **LLM Pipeline**: Ollama API running the `qwen2.5:7b` model

---

## 🏗️ System Architecture

The portal is designed as a **fully decoupled architecture**, splitting presentation from business logic and background processing:

```
                  ┌───────────────────────────────┐
                  │      Next.js Frontend         │
                  │   (Port 3000 / React / MUI)  │
                  └──────────────┬────────────────┘
                                 │
                         HTTP REST Requests
                                 │
                  ┌──────────────▼────────────────┐
                  │       Laravel Backend         │
                  │   (Port 8000 / REST API)      │
                  └──────┬────────┬────────┬──────┘
                         │        │        │
            Eloquent SQL │        │        │ shell_exec()
                         │        │        │ (Multipart PDF)
    ┌────────────────────▼┐       │   ┌────▼────────────────────────┐
    │     MySQL 8.0       │       │   │    Python LLM Parser        │
    │  (Schema: cdc_db)   │       │   │ (PyMuPDF & Ollama Client)   │
    └─────────────────────┘       │   └────────────┬────────────────┘
                                  │                │
                             SMTP │                │ HTTP API localhost
                                  │                │
                    ┌─────────────▼─┐      ┌───────▼────────────────┐
                    │  Gmail Server │      │   Local Ollama Server  │
                    │ (SMTP Email)  │      │  (Model: qwen2.5:7b)   │
                    └───────────────┘      └────────────────────────┘
```

---

##  Folder Structure

The repository is organized into distinct directories for isolated development:

```
dbms-project/
├── backend/                  # Laravel 13 API Application
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/ # 13 REST Controllers (Auth, JNFs, INFs, Admin)
│   │   │   └── Requests/        # Form Validation Rules (StoreJnfRequest, etc.)
│   │   ├── Models/              # 26 Eloquent Models
│   │   └── Services/            # PDF compiling & Mail wrapper logic
│   ├── config/                  # Core Laravel Configuration files
│   ├── database/
│   │   ├── migrations/          # 26 DB Migrations defining Schema
│   │   └── seeders/             # Database Seeders for testing data
│   ├── pdf_parser/              # Python PDF Processing Script
│   ├── resources/views/         # Blade Templates (PDF layout, HTML emails)
│   ├── routes/api.php           # API Endpoints (All 30+ endpoints)
│   └── tests/                   # PHPUnit Integration Tests
├── frontend/                 # Next.js 16 Client Application
│   ├── public/                  # Assets (Logos, SVGs, static files)
│   └── src/
│       ├── app/                 # Next.js App Router Page Layouts
│       │   ├── admin/           # Admin Dashboard (Reviewing, Excel Export)
│       │   ├── dashboard/       # Recruiter Dashboard
│       │   ├── login/           # Recruiter Sign-in Page
│       │   └── register/        # Recruiter Multi-step Signup Wizard
│       ├── components/          # Reusable UI widgets (Layouts, Tabs)
│       ├── lib/                 # Axios configuration, custom hooks, validations
│       └── theme/               # Material UI Design Palette & Tokens
└── ppt/                      # Presentation Slides and Diagrams
```

---

##  Installation & Local Setup

### Prerequisites
- **PHP** >= 8.3 & **Composer**
- **Node.js** >= 18.0 & **npm**
- **MySQL** >= 8.0
- **Python** >= 3.10 & **Ollama** (for PDF Auto-fill feature)

---

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install PHP dependencies:
   ```bash
   composer install
   ```
3. Create database configurations:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and set your MySQL credentials:*
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=cdc_portal
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   ```
4. Run migrations and database seeding:
   ```bash
   php artisan key:generate
   php artisan migrate --seed
   ```
5. Launch the local development server:
   ```bash
   php artisan serve
   ```
   *(Running by default on `http://127.0.0.1:8000`)*

---

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Create local environment configurations:
   ```bash
   cp .env.example .env.local
   ```
   *Verify your API backend endpoint configuration:*
   ```env
   NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
   ```
4. Launch the Next.js development server:
   ```bash
   npm run dev
   ```
   *(Access the app at `http://localhost:3000`)*

---

### 3. AI PDF Parser Setup (Optional)

1. Make sure you have **Ollama** installed and running on your local machine.
2. Download the required lightweight LLM model:
   ```bash
   ollama pull qwen2.5:7b
   ```
3. Install Python requirements in the root directory:
   ```bash
   pip install -r requirements.txt
   ```

---

##  Usage & User Flows

### Recruiter Flow
1. **Verification**: Sign up via `/register`. Check your mailbox for the 6-digit verification code.
2. **Setup Profile**: Complete company data (size, turnover, website, logo).
3. **Wizard**: Click "New JNF" or "New INF".
4. **Draft / Auto-fill**: Either drag-and-drop a PDF brochure to auto-fill or input manually. Drafts are automatically stored in the background.
5. **Finalize**: Submit the JNF/INF. Once finalized, the form is locked and goes into the Admin verification queue.

### Admin Flow
1. **Login**: Log in as an administrator on the portal.
2. **Reviewing Queue**: View pending submissions from corporate partners.
3. **Approve/Reject**: Review PDF configurations. Approve or reject with detailed review notes sent back to the recruiter.
4. **Roster Export**: Click the Excel export button to download aggregated spreadsheets containing active recruitment listings.

---

##  API Documentation

All routes reside under `/api` prefix and return JSON payloads.

### Authentication Endpoints
| Endpoint | Method | Description | Auth Required |
|---|---|---|---|
| `/auth/login` | `POST` | Authenticates user credentials & returns user payload. | No |
| `/auth/logout` | `POST` | Invalidates active user session. | Yes |
| `/registration/send-otp` | `POST` | Sends a verification code to the recruiter's email. | No |
| `/registration/verify-otp`| `POST` | Verifies the OTP and initiates a registration draft. | No |
| `/registration/submit` | `POST` | Commits company, profile, and user records. | No |

### JNF/INF Listing & Modification
| Endpoint | Method | Description | Role |
|---|---|---|---|
| `/jnfs` | `GET` | Fetch all JNFs for the authenticated company. | Recruiter |
| `/jnfs` | `POST` | Create a new Job Notification Form. | Recruiter |
| `/jnfs/{id}` | `GET` / `PUT` | View or modify details of a specific JNF. | Recruiter |
| `/jnfs/{id}/finalize` | `POST` | Lock draft and submit JNF for administrator review. | Recruiter |
| `/jnfs/{id}/duplicate` | `POST` | Clone an existing job listing to form a new draft. | Recruiter |
| `/jnf-draft/save` | `POST` | Auto-save active wizard state database row. | Recruiter |

### Administrative Controls
| Endpoint | Method | Description | Role |
|---|---|---|---|
| `/admin/companies` | `GET` | Fetch all registered corporate profiles. | Admin |
| `/admin/jnfs` | `GET` | Fetch all submitted JNFs across all companies. | Admin |
| `/admin/jnfs/{id}/status` | `PUT` | Approve, reject or revert a JNF. | Admin |
| `/admin/jnfs/{id}/change-request` | `PUT` | Accept or decline a recruiter's change request. | Admin |
| `/admin/audit-logs` | `GET` | Audit trail of every form change, with JSON export. | Admin |
| `/alumni/applications` | `GET` | Fetch applications submitted by alumni. | Admin |
| `/pdf/alumni/{id}` | `GET` | Download an alumni application as PDF. | Admin |

---

##  Security Model

Every rule below is enforced on the server; the frontend's role checks only decide what to show.

*   **Authentication**: All recruiter and admin endpoints sit behind Laravel Sanctum (`auth:sanctum`). Only login, OTP registration, password reset and the public alumni form are open.
*   **Role-based access**: Admin routes go through the `EnsureRole` middleware (`role:admin`), which returns `403` for anyone else, whatever the client claims.
*   **Company ownership**: A recruiter can only read, edit, finalize, duplicate, delete or download forms that belong to their own company. Ownership is checked against the logged-in user's company, never against a `company_id` sent in the request.
*   **Admin-controlled fields**: Recruiters can't set `status`, `approved_at`, `rejection_reason` or `company_id` on a form, so a form can only be approved, or moved to another company, by an admin.
*   **Audit trail**: Every change to a submitted form is written to `audit_logs`, and the affected party is notified by email.

---

##  Roadmap

1.  **Queue outgoing email**: Mail is sent synchronously today; moving to `QUEUE_CONNECTION=database` with `Mail::queue()` would stop SMTP from blocking requests.
2.  **Paginate admin listings**: Admin list endpoints use `get()`; switching to `paginate()` keeps memory flat as the number of companies grows.
3.  **Isolate the PDF parser**: The Python parser runs through `shell_exec()`; a small FastAPI service in its own container would be safer and easier to host.
4.  **Feature tests**: Cover the ownership and role rules above with PHPUnit feature tests.

---

##  Contributors & Contact

- **Disha Narang** (24JE0894)
- **Mannan Golchha** (24JE0908)
- **Shivansh Gautam** (24JE0925)
- **Sanket Singhal** (24JE0920)
- **Vishal Kannaujiya** (24JE0931)
- **Yash Jha** (24JE0933)

**Academic Institution**: IIT (ISM) Dhanbad  
**Course Project**: Database Management Systems (DBMS) Course Group 6

---
*Developed with ❤️ by Group 6 for Career Development Centre (CDC), IIT (ISM) Dhanbad.*
