# Operations

## Daily Operations

- Review `/status` for health, performance, and dependency state.
- Review application logs for elevated error or fatal events.
- Confirm background job queues are draining.
- Confirm billing plan reads and admin dashboard load successfully.
- Check database storage and connection utilization.

## Maintenance Tasks

- Rotate secrets on the documented cadence.
- Verify backup creation and restore viability.
- Review failed background jobs and retry where appropriate.
- Review slow query and request latency trends.
- Keep Node.js, pnpm, Prisma, Next.js, and security patches current through planned releases.

## Database Migrations

Run `pnpm db:status` before deployment and `pnpm db:deploy` during release. Use a pre-deployment backup for production schema changes.

## Log Inspection

Use platform logs for application stdout/stderr. The internal logging service redacts sensitive context and supports inspection through admin system actions.

## Health Checks

- `/health` checks database, jobs, queue depth, AI provider configuration, and storage state.
- `/ready` indicates whether the app should receive traffic.
- `/status` combines health and performance metrics.

## Backup Verification

Backups are only valuable when restores work. Restore the latest backup into an isolated database at least monthly and before major schema releases.

## Release Process

Use semantic version tags, run release validation, package artifacts, deploy migrations, deploy app code, and complete post-deployment checks.

See [docs/operations/release-management.md](/Users/devil03/Desktop/Tech%20PROJECT/docs/operations/release-management.md).
