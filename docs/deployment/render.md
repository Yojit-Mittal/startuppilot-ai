# Render Deployment Guide

## Prerequisites

- Render web service connected to the repository.
- Render PostgreSQL or external managed PostgreSQL.
- Supabase production redirect URLs configured.
- Environment group for shared secrets.

## Environment Variables

Create a production environment group with all required variables from `.env.example`. Use Render secret values for server-only credentials.

## Database Setup

Provision PostgreSQL, copy the internal connection string for runtime when applicable, and keep a direct migration URL for `DIRECT_URL`. Run Prisma migrations before promoting the web service.

## Deployment Steps

1. Create a web service.
2. Select Docker deployment with `Dockerfile`, or set build command `pnpm install --frozen-lockfile && pnpm db:generate && pnpm build`.
3. Set start command `pnpm start` for non-Docker deployments.
4. Attach the environment group.
5. Run `pnpm db:status` and `pnpm db:deploy`.
6. Deploy the service.

## Verification

Verify Render health checks, `/ready`, `/health`, `/status`, login, admin dashboard, and background jobs.

## Rollback

Use Render rollback to a previous deploy. If a migration blocks app rollback, ship a compatible roll-forward fix or restore from backup.
