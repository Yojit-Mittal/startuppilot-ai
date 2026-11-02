# Google Cloud Deployment Guide

## Prerequisites

- Google Cloud project with billing enabled.
- Artifact Registry for Docker images.
- Cloud Run, GKE, or App Engine flexible target.
- Cloud SQL PostgreSQL or approved managed PostgreSQL.
- Secret Manager for production secrets.

## Environment Variables

Store server-only values in Secret Manager. Configure public `NEXT_PUBLIC_*` values as service environment variables. Keep production and staging secrets in separate projects or secret namespaces.

## Database Setup

Provision Cloud SQL PostgreSQL with backups enabled. Configure runtime access through the platform connector or private networking. Use migration credentials for `pnpm db:deploy`.

## Deployment Steps

1. Build the Docker image.
2. Push the image to Artifact Registry.
3. Run `pnpm db:status` and `pnpm db:deploy`.
4. Deploy to Cloud Run, GKE, or App Engine flexible.
5. Configure container port `3000`.
6. Configure health checks against `/ready` and `/health`.

## Verification

Check service revision health, logs, `/health`, `/ready`, `/status`, auth redirects, dashboard data, AI workflows, and job processing.

## Rollback

Route traffic back to the previous Cloud Run revision or redeploy the previous image. Confirm schema compatibility before app rollback.
