# Fly.io Deployment Guide

## Prerequisites

- Fly.io app and organization.
- Fly Postgres or external PostgreSQL.
- Docker available in CI/CD.
- Supabase production redirect URLs configured for the Fly domain.

## Environment Variables

Set server secrets with `fly secrets set`. Set public variables that are safe to expose as normal app environment values. Keep server-only keys out of client-prefixed names.

## Database Setup

Attach Fly Postgres or configure external PostgreSQL. Use pooled runtime connections where available. Run migrations as a release command or CI deployment step with `pnpm db:deploy`.

## Deployment Steps

1. Create the Fly app.
2. Configure app port `3000`.
3. Build with the production `Dockerfile`.
4. Set secrets from `.env.example`.
5. Run `pnpm db:status` and `pnpm db:deploy`.
6. Deploy with `fly deploy`.

## Verification

Check `fly status`, app logs, `/health`, `/ready`, `/status`, auth redirects, dashboard load, and job execution.

## Rollback

Use `fly releases` and `fly deploy --image <previous-image>` or redeploy the previous release. Validate database schema compatibility before rollback.
