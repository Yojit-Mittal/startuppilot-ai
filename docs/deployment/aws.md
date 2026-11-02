# AWS Deployment Guide

## Prerequisites

- AWS account with IAM least-privilege access.
- ECR repository for Docker images.
- ECS Fargate, App Runner, or Elastic Beanstalk target.
- RDS PostgreSQL or approved managed PostgreSQL.
- Secrets Manager or SSM Parameter Store.

## Environment Variables

Store server-only values in Secrets Manager or SSM Parameter Store. Inject public `NEXT_PUBLIC_*` variables into the task definition or service configuration.

## Database Setup

Create RDS PostgreSQL with backups enabled, private networking, TLS, and separate credentials for runtime and migrations where possible. Run `pnpm db:deploy` from CI/CD with migration credentials.

## Deployment Steps

1. Build the Docker image from `Dockerfile`.
2. Push the image to ECR.
3. Run `pnpm db:status` and `pnpm db:deploy`.
4. Deploy to ECS Fargate, App Runner, or Elastic Beanstalk.
5. Configure load balancer health checks against `/ready`.
6. Route production DNS to the service.

## Verification

Verify target group health, CloudWatch logs, `/health`, `/ready`, `/status`, Supabase callbacks, AI requests, and background jobs.

## Rollback

Redeploy the previous ECR image or ECS task definition. Confirm schema compatibility and restore RDS only when an approved incident response requires it.
