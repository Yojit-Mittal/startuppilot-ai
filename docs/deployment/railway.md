# Railway Deployment Guide

## Prerequisites

- Railway project with a web service.
- Railway PostgreSQL or external managed PostgreSQL.
- Supabase project configured for the Railway domain.
- Production secrets configured in Railway variables.

## Environment Variables

Set required variables in Railway Variables. Use Railway's generated PostgreSQL URL for `DATABASE_URL` when pooled access is available and a direct connection URL for `DIRECT_URL`.

## Database Setup

Provision PostgreSQL and verify network access from the app service. Run `pnpm db:deploy` before promoting production traffic.

## Deployment Steps

1. Create a Railway service from the repository.
2. Select Dockerfile deployment or Next.js buildpack deployment.
3. Configure all variables from `.env.example`.
4. Set start command to `pnpm start` for buildpack deployments or use the Docker `CMD`.
5. Run the Deployment workflow.
6. Promote the successful deployment to production.

## Verification

Verify `/ready` returns HTTP 200, then check `/health`, `/status`, auth, dashboard data, and background jobs.

## Rollback

Redeploy the previous Railway deployment or image. Confirm migration compatibility before rollback and restore the database only from an approved backup.
