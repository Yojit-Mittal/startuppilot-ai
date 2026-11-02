# Backup and Recovery

## Backup Strategy

- Run automated PostgreSQL backups at least daily.
- Take manual backups immediately before production migrations.
- Store backups outside the primary database region when the provider supports it.
- Encrypt backups at rest and restrict restore permissions.
- Retain daily backups for 14 days and monthly backups for 12 months unless customer or regulatory requirements demand more.

## Local Backup Command

```bash
DATABASE_URL="postgresql://..." pnpm backup:db
```

Backups are written to `backups/` by default. Set `BACKUP_DIR` to override the output path.

## Restore Procedure

1. Stop write traffic or place the app in maintenance mode at the platform level.
2. Confirm the target database is correct.
3. Restore with `DATABASE_URL="postgresql://..." pnpm restore:db backups/startuppilot.dump`.
4. Run `pnpm db:status`.
5. Start the compatible app release.
6. Verify `/health`, `/ready`, login, dashboard access, background jobs, and admin views.

## Disaster Recovery Checklist

- Identify incident start time.
- Select the newest clean backup before the incident.
- Confirm recovery owner and approver.
- Restore into an isolated database first when time permits.
- Point staging at the restored database and run smoke checks.
- Restore production or promote the restored database.
- Record customer impact, data loss estimate, and follow-up actions.

## Objectives

- Recovery Point Objective: 24 hours by default, 1 hour for paid production once managed continuous backups are enabled.
- Recovery Time Objective: 4 hours for standard production incidents, 1 hour for critical launch incidents with an active operator.
