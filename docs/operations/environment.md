# Environment Reference

## Required Production Variables

| Variable | Required | Scope | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Yes | Client/server | Canonical application URL, including protocol. |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Client/server | Supabase project URL for authentication. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Client/server | Supabase publishable key for browser and server auth clients. |
| `DATABASE_URL` | Yes | Server | Pooled PostgreSQL connection string for runtime queries. |
| `DIRECT_URL` | Yes | Server | Direct PostgreSQL connection string for Prisma migrations. |
| `GEMINI_API_KEY` | Yes | Server | Gemini provider key for AI workflows. |
| `JOB_WORKER_SECRET` | Yes | Server | Shared secret for protected background job execution. |
| `QSTASH_TOKEN` | Yes on Vercel unless using an external worker | Server | QStash token used to publish durable background job deliveries. |
| `QSTASH_PUBLISH_URL` | Yes on Vercel unless using an external worker | Server | QStash publish endpoint targeting `/api/jobs/process`. |

## Optional Variables

| Variable | Environment | Description |
| --- | --- | --- |
| `NODE_ENV` | All | `development`, `test`, or `production`. |
| `NEXT_PUBLIC_DEPLOYMENT_ENV` | All | `development`, `staging`, or `production`. |
| `NEXT_PUBLIC_APP_NAME` | All | Public product display name. |
| `NEXT_PUBLIC_APP_VERSION` | Build | Version exposed in health metadata. |
| `NEXT_PUBLIC_BUILD_TIME` | Build | Build timestamp or CI run identifier. |
| `NEXT_PUBLIC_COMMIT_SHA` | Build | Source revision exposed in health metadata. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | All | Legacy Supabase anon key fallback. Prefer `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |
| `GEMINI_FREE_MODELS` | Server | Optional comma-separated subset/reordering of the approved free Gemini models. Defaults to the complete pinned fallback chain. Any other model fails closed. |
| `JOB_WORKER_URL` | Server | Optional external worker endpoint used instead of QStash queue dispatch. |
| `ADMIN_USER_IDS` | Server | Comma-separated user IDs with admin access. |
| `SEED_USER_ID` | Seed | User ID used by Prisma seed. |
| `SEED_USER_EMAIL` | Seed | Email used by Prisma seed. |

## Environment Separation

- Development: `.env.local`, local database, development Supabase project, local worker URL.
- Staging: separate database, separate Supabase project, production-like secrets, non-customer data.
- Production: production database, production Supabase project, locked secrets, reviewed migration access.

## Validation

Runtime validation lives in `config/env.ts`. Production readiness validation runs with `pnpm deploy:check`.
