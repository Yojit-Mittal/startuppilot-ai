# Vercel Production Deployment

This guide is for deploying StartupPilot AI to Vercel as a Next.js App Router application using Supabase Auth, Prisma, Supabase PostgreSQL, and Gemini.

Do not store real secrets in source control. Configure all secret values in Vercel Project Settings.

## 1. Create The Vercel Project

1. Import the GitHub repository into Vercel.
2. Select the Next.js framework preset.
3. Use the repository root as the project root.
4. Keep the default output directory. The app does not require a custom server.
5. Use Node.js 22.x. The repository declares `node >=22.12.0` and `pnpm >=11.0.0`.

## 2. Build Configuration

Recommended settings:

| Setting | Value |
| --- | --- |
| Install Command | `pnpm install --frozen-lockfile` |
| Build Command | `pnpm build` |
| Development Command | `pnpm dev` |
| Framework Preset | Next.js |

Run Prisma migrations separately before promoting a deployment:

```bash
pnpm db:generate
pnpm db:deploy
pnpm build
```

Do not run `prisma migrate dev`, `prisma migrate reset`, or `prisma db push --force-reset` against production.

## 3. Environment Variables

Add these variables in Vercel for Production, Preview, and Development. Use separate Supabase projects/databases for production and preview when possible.

| Variable | Production | Preview | Development | Scope |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Required | Required | Optional | Public |
| `NEXT_PUBLIC_DEPLOYMENT_ENV` | `production` | `staging` or `development` | `development` | Public |
| `NEXT_PUBLIC_SUPABASE_URL` | Required | Required | Required | Public |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Required | Required | Required | Public |
| `DATABASE_URL` | Required | Required | Required | Server |
| `DIRECT_URL` | Required | Required | Required | Server |
| `GEMINI_API_KEY` | Required | Required for AI tests | Required for AI tests | Server |
| `GEMINI_FREE_MODELS` | Optional | Optional | Optional | Server |
| `JOB_WORKER_SECRET` | Required | Required | Optional locally | Server |
| `QSTASH_TOKEN` | Recommended for Vercel job dispatch | Recommended | Optional locally | Server |
| `QSTASH_PUBLISH_URL` | Recommended for Vercel job dispatch | Recommended | Optional locally | Server |
| `JOB_WORKER_URL` | Optional external worker fallback | Optional external worker fallback | Optional locally | Server |
| `ADMIN_USER_IDS` | Optional | Optional | Optional | Server |

Never create `NEXT_PUBLIC_GEMINI_API_KEY`, `NEXT_PUBLIC_DATABASE_URL`, or `NEXT_PUBLIC_DIRECT_URL`.

## 4. Supabase Auth Configuration

In Supabase Dashboard, open Authentication -> URL Configuration.

Set Site URL:

```text
https://YOUR-VERCEL-DOMAIN
```

Add redirect URLs:

```text
https://YOUR-VERCEL-DOMAIN/auth/callback
https://YOUR-PREVIEW-DOMAIN/auth/callback
http://localhost:3000/auth/callback
```

Do not invent the production domain in source code. Use the real deployed URL in Supabase and Vercel.

## 5. Database And Migrations

Use Supabase's pooled connection string for `DATABASE_URL` and the direct/session connection string for `DIRECT_URL`.

Release flow:

1. Confirm Vercel variables point to the intended Supabase project.
2. Run `pnpm db:generate`.
3. Run `pnpm db:deploy`.
4. Apply Supabase-only RLS SQL from `supabase/migrations` if it has not already been applied.
5. Deploy to Vercel.
6. Verify `/health`, `/ready`, login, dashboard, project creation, and at least one AI job.

## 6. Background AI Jobs On Vercel

StartupPilot's Jobs dashboard creates `BackgroundJob` records and dispatches workers through `JobQueueService`.

Local development can fall back to in-process execution. Vercel serverless deployments must use a durable dispatch path; production dispatch fails closed when no durable worker is configured.

Recommended QStash setup:

1. Set `JOB_WORKER_SECRET` to a random per-environment secret.
2. Set `QSTASH_TOKEN` to the server-side Upstash QStash token.
3. Set `QSTASH_PUBLISH_URL` to the QStash publish endpoint for the deployed worker URL:

```text
https://qstash.upstash.io/v2/publish/https%3A%2F%2FYOUR-DOMAIN%2Fapi%2Fjobs%2Fprocess
```

`JobQueueService` sends the QStash bearer token to QStash and forwards `JOB_WORKER_SECRET` to `/api/jobs/process` with `Upstash-Forward-Authorization`. The worker route rejects invalid secrets, validates the job id, atomically claims queued jobs, and treats duplicate deliveries as safe no-ops.

If using a separate external worker instead of QStash, set `JOB_WORKER_URL` to that worker's `/api/jobs/process` URL and set `JOB_WORKER_SECRET`. This direct worker path does not provide QStash redelivery by itself.

The worker route processes the job synchronously once invoked. Retryable Gemini failures are stored on the job and returned as retryable HTTP 503 responses for queue redelivery. Long Gemini/report jobs can approach serverless duration limits, so production deployments should monitor failures and consider moving long-running jobs to a dedicated worker runtime if job duration grows.

## 7. Gemini Configuration

Set `GEMINI_API_KEY` only as a server-side Vercel variable. The default free-only fallback order is `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`, then `gemini-3.1-flash-lite`. Optionally set `GEMINI_FREE_MODELS` to a comma-separated subset or reordered list of those exact IDs. Other model IDs are rejected before a request is sent.

## 8. Deployment Verification

After deployment:

1. Open `/`.
2. Open `/login`.
3. Sign in with a verified Supabase user.
4. Open `/dashboard`.
5. Create a test project.
6. Run one AI feature and verify the generated result persists after refresh.
7. Open `/auth/logout`.
8. Confirm `/dashboard` redirects to `/login?next=%2Fdashboard`.
9. Check `/health`, `/ready`, and Vercel function logs.

## 9. Rollback

Use Vercel's previous deployment promotion for application rollbacks. Only roll back across database migrations after confirming the old code remains compatible with the current schema. Prefer roll-forward fixes when a migration introduced new required tables or columns.
