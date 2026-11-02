# Roadmap

StartupPilot AI is feature-complete for the current commercial packaging milestone. Future work should stay release-driven and guarded by tests, security review, and operational documentation.

## Near-Term Engineering

- Expand migration smoke tests around high-risk schema changes.
- Add load-test scenarios for dashboard and AI workflows.
- Improve admin diagnostics around background job failure clusters.
- Add release dashboards using existing health, status, and logging surfaces.

## Platform Readiness

- Keep Docker, Node.js, Prisma, and Next.js versions aligned with supported LTS windows.
- Rehearse disaster recovery before major customer launches.
- Review CI/CD permissions quarterly.
- Revalidate provider deployment guides when platform defaults change.

## Governance

- Keep product functionality changes separate from operational packaging changes.
- Require security review for authentication, RBAC, and data export changes.
- Require backup and rollback notes for every database migration.
