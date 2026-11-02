# Troubleshooting

## Migration Failures

Run `pnpm db:status` to identify failed or pending migrations. Inspect the failing SQL under `prisma/migrations`. Restore from backup only when the migration partially applied and cannot be safely rolled forward.

## Database Connection Issues

Verify `DATABASE_URL`, `DIRECT_URL`, network access, TLS requirements, connection limits, and provider maintenance status. Use a pooled URL for runtime traffic and a direct URL for migrations when the provider supports both.

## Authentication Issues

Verify Supabase project URL, anon key, redirect URLs, cookie domain, production `NEXT_PUBLIC_APP_URL`, and route protection behavior. Restart the app after changing auth environment variables.

## Gemini API Failures

Verify `GEMINI_API_KEY`, quota, model access, provider status, and request payload size. Health may show AI as degraded when the key is missing.

## Background Job Failures

Verify `JOB_WORKER_SECRET`, `JOB_WORKER_URL`, queue depth, failed job count, and worker route logs. If QStash is used, verify token and publish URL separately.

## Docker Issues

Rebuild images with `docker compose build --no-cache`. Confirm `.env` exists for production compose and `.env.local` exists for development compose. Verify PostgreSQL health checks before app startup.

## Build Failures

Run `pnpm db:generate`, `pnpm lint`, `pnpm typecheck`, and `pnpm build` locally with the same Node version as CI. Missing Supabase env values are the most common production build issue.

## Deployment Failures

Check platform build logs, environment variable names, migration status, image architecture, health check target, and outbound network access to PostgreSQL, Supabase, and Gemini.
