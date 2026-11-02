# Database Operations

## Prisma Generate

Run `pnpm db:generate` after installing dependencies, changing `prisma/schema.prisma`, or updating Prisma packages.

## Migration Development

Use `pnpm db:migrate` for local development. This creates and applies Prisma migrations against the local database.

## Production Migration Deployment

1. Back up the production database.
2. Confirm the app release has passed CI.
3. Run `pnpm db:status` against the production database.
4. Run `pnpm db:deploy`.
5. Run `pnpm db:status` again.
6. Deploy the application image or hosted build.
7. Verify `/ready` and core workflows.

## Supabase Projects

When moving to a new Supabase project, update all four Supabase/Postgres variables together:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `DATABASE_URL`
- `DIRECT_URL`

The public URL/key and database URLs must belong to the same Supabase project. Prisma migrations use `DIRECT_URL`; runtime repositories use `DATABASE_URL`. Supabase-specific RLS policies live in `supabase/migrations` and should be applied after the Prisma schema exists.

## Seeding

Use `pnpm db:seed` only for development and approved staging environments. Production seed data should be handled through explicit admin workflows or audited scripts.

## Rollback Strategy

Prisma migrations are forward-first. Prefer a roll-forward migration for schema defects. Use database restore only when a migration causes data corruption or an unrecoverable partial state. Always redeploy an application version compatible with the restored schema.

## Migration Verification

- Every migration directory must be committed.
- `prisma/migrations/migration_lock.toml` must remain present.
- CI runs `pnpm db:deploy` against PostgreSQL.
- Deployment runs `pnpm db:status` before build.

## Connection Pooling

Use a pooled PostgreSQL URL for `DATABASE_URL` and a direct database URL for `DIRECT_URL` where the provider supports both. Keep migration connections outside the pool when possible. Size the pool for the hosting platform concurrency and Prisma client lifecycle.
