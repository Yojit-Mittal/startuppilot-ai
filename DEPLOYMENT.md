# Deployment

## Deployment Workflow

1. Confirm the release version in `package.json`, `VERSION`, and `CHANGELOG.md`.
2. Run CI on the target branch.
3. Set production environment variables in the target platform.
4. Run `pnpm db:generate`.
5. Run `pnpm db:status` against the production database.
6. Run `pnpm db:deploy` during the deployment window.
7. Build with `pnpm build` or `docker build -t startuppilot-ai:<version> .`.
8. Deploy the generated Next.js standalone app or Docker image.
9. Verify `/health`, `/ready`, and `/status`.
10. Confirm login, dashboard access, admin access, background job processing, and AI request behavior.

## Environments

- Development uses `.env.local`, local PostgreSQL, and `pnpm dev`.
- Staging mirrors production with separate Supabase, PostgreSQL, secrets, and domains.
- Production uses locked secrets, migration-reviewed schema changes, backups, and release tags.

## Docker

Use `pnpm docker:dev` for local container development and `pnpm docker:prod` for a production-like local run. Production images use Next.js standalone output and run as a non-root user.

## Database

Prisma migrations are deployed with `pnpm db:deploy`. Verify pending migrations with `pnpm db:status` before deployment. Seed only development and approved staging environments.

## Rollback

Prefer roll-forward fixes for application code. If a release must be rolled back, redeploy the previous image or platform version, then verify schema compatibility. Database rollback requires a pre-deployment backup and a written restore decision because Prisma migrations are forward-oriented.

## Provider Guides

- [Vercel](/Users/devil03/Desktop/Tech%20PROJECT/docs/deployment/vercel.md)
- [Railway](/Users/devil03/Desktop/Tech%20PROJECT/docs/deployment/railway.md)
- [Fly.io](/Users/devil03/Desktop/Tech%20PROJECT/docs/deployment/fly-io.md)
- [Render](/Users/devil03/Desktop/Tech%20PROJECT/docs/deployment/render.md)
- [AWS](/Users/devil03/Desktop/Tech%20PROJECT/docs/deployment/aws.md)
- [Azure](/Users/devil03/Desktop/Tech%20PROJECT/docs/deployment/azure.md)
- [Google Cloud](/Users/devil03/Desktop/Tech%20PROJECT/docs/deployment/google-cloud.md)
