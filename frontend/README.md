# CDC Portal — Frontend (Next.js)

Recruiter and admin dashboards for the CDC recruitment portal. See the [root README](../README.md) for the full overview.

## Setup

```bash
npm install
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at the backend
npm run dev                  # http://localhost:3000
```

## Layout

- `src/app/dashboard`: recruiter pages (JNFs, INFs, profile)
- `src/app/dashboard/admin`: admin pages (review queues, companies, alumni)
- `src/components/jnf`, `src/components/inf`: tabs of the multi-step form wizards
- `src/lib/api.ts`: Axios client that attaches the Sanctum token
- `src/lib/*StepSchemas.ts`: Zod validation for each wizard step
