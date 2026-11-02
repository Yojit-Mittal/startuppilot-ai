# Azure Deployment Guide

## Prerequisites

- Azure subscription with resource group.
- Azure Container Apps, App Service for Containers, or AKS target.
- Azure Database for PostgreSQL or approved external PostgreSQL.
- Key Vault for secrets.

## Environment Variables

Store server-only values in Key Vault or platform secrets. Configure public `NEXT_PUBLIC_*` variables in the app environment settings.

## Database Setup

Provision PostgreSQL with backups, TLS, and firewall rules allowing the app runtime and migration runner. Use separate direct migration access when available.

## Deployment Steps

1. Build the Docker image.
2. Push it to Azure Container Registry.
3. Run `pnpm db:status` and `pnpm db:deploy`.
4. Deploy to Container Apps, App Service, or AKS.
5. Configure readiness probe `/ready` and liveness probe `/health`.
6. Configure DNS and TLS.

## Verification

Check deployment status, logs, `/health`, `/ready`, `/status`, auth, dashboard, admin, AI, and jobs.

## Rollback

Roll back to the previous container image or deployment revision. Restore PostgreSQL only after confirming app rollback cannot safely handle the migrated schema.
